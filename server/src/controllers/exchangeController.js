const ExchangeRequest = require('../models/ExchangeRequest');
const User = require('../models/User');
const Conversation = require('../models/Message');
const ApiResponse = require('../utils/apiResponse');
const { createNotification } = require('../services/notificationService');
const { awardXP } = require('../services/gamificationService');

// @desc    Send exchange request
exports.sendRequest = async (req, res, next) => {
  try {
    const { receiverId, senderSkill, receiverSkill, message, proposedSchedule } = req.body;
    if (req.user._id.toString() === receiverId) {
      return ApiResponse.error(res, 400, 'Cannot send request to yourself');
    }
    const receiver = await User.findById(receiverId);
    if (!receiver) return ApiResponse.error(res, 404, 'User not found');

    const existing = await ExchangeRequest.findOne({
      $or: [
        { sender: req.user._id, receiver: receiverId, status: 'pending' },
        { sender: receiverId, receiver: req.user._id, status: 'pending' },
      ],
    });
    if (existing) return ApiResponse.error(res, 400, 'Exchange request already pending');

    const io = req.app.get('io');
    const exchange = await ExchangeRequest.create({
      sender: req.user._id,
      receiver: receiverId,
      senderSkill,
      receiverSkill,
      message,
      proposedSchedule,
    });

    await createNotification(io, {
      recipient: receiverId,
      sender: req.user._id,
      type: 'exchange_request',
      title: 'New Skill Exchange Request',
      body: `${req.user.name} wants to exchange ${senderSkill?.name} ↔ ${receiverSkill?.name}`,
      link: `/exchanges/${exchange._id}`,
      data: { exchangeId: exchange._id },
    });

    await awardXP(req.user._id, 10, 'exchange_request_sent');
    return ApiResponse.success(res, 201, 'Exchange request sent', exchange);
  } catch (error) {
    next(error);
  }
};

// @desc    Accept / reject request
exports.respondToRequest = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return ApiResponse.error(res, 400, 'Status must be accepted or rejected');
    }
    const exchange = await ExchangeRequest.findById(req.params.id);
    if (!exchange) return ApiResponse.error(res, 404, 'Exchange request not found');
    if (exchange.receiver.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 403, 'Not authorized');
    }
    if (exchange.status !== 'pending') return ApiResponse.error(res, 400, 'Request already responded to');

    exchange.status = status;
    if (status === 'rejected') exchange.rejectionReason = rejectionReason;
    if (status === 'accepted') {
      // Create conversation
      const conv = await Conversation.create({
        participants: [exchange.sender, exchange.receiver],
        exchangeRequest: exchange._id,
      });
      exchange.chatRoom = conv._id;
      await awardXP(req.user._id, 20, 'exchange_accepted');
      await awardXP(exchange.sender, 20, 'exchange_accepted');
    }
    await exchange.save();

    const io = req.app.get('io');
    await createNotification(io, {
      recipient: exchange.sender,
      sender: req.user._id,
      type: status === 'accepted' ? 'exchange_accepted' : 'exchange_rejected',
      title: `Exchange Request ${status === 'accepted' ? 'Accepted! 🎉' : 'Rejected'}`,
      body: `${req.user.name} ${status === 'accepted' ? 'accepted' : 'rejected'} your exchange request`,
      link: `/exchanges/${exchange._id}`,
    });

    return ApiResponse.success(res, 200, `Request ${status}`, exchange);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all exchanges for user
exports.getMyExchanges = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    };
    if (status) query.status = status;

    const [exchanges, total] = await Promise.all([
      ExchangeRequest.find(query)
        .populate('sender', 'name username avatar reputationScore')
        .populate('receiver', 'name username avatar reputationScore')
        .sort({ createdAt: -1 })
        .skip((parseInt(page) - 1) * parseInt(limit))
        .limit(parseInt(limit)),
      ExchangeRequest.countDocuments(query),
    ]);
    return ApiResponse.paginated(res, exchanges, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single exchange
exports.getExchange = async (req, res, next) => {
  try {
    const exchange = await ExchangeRequest.findById(req.params.id)
      .populate('sender', 'name username avatar bio skillsToTeach skillsToLearn reputationScore')
      .populate('receiver', 'name username avatar bio skillsToTeach skillsToLearn reputationScore')
      .populate('chatRoom');
    if (!exchange) return ApiResponse.error(res, 404, 'Exchange not found');
    const isParticipant = [exchange.sender._id.toString(), exchange.receiver._id.toString()].includes(req.user._id.toString());
    if (!isParticipant && !req.user.isAdmin) return ApiResponse.error(res, 403, 'Not authorized');
    return ApiResponse.success(res, 200, 'Exchange fetched', exchange);
  } catch (error) {
    next(error);
  }
};

// @desc    Complete exchange
exports.completeExchange = async (req, res, next) => {
  try {
    const exchange = await ExchangeRequest.findById(req.params.id);
    if (!exchange) return ApiResponse.error(res, 404, 'Exchange not found');
    if (exchange.status !== 'accepted') return ApiResponse.error(res, 400, 'Exchange must be accepted first');
    const isParticipant = [exchange.sender.toString(), exchange.receiver.toString()].includes(req.user._id.toString());
    if (!isParticipant) return ApiResponse.error(res, 403, 'Not authorized');

    exchange.status = 'completed';
    exchange.completedAt = new Date();
    await exchange.save();

    if (!exchange.xpAwarded) {
      await awardXP(exchange.sender, 150, 'exchange_completed');
      await awardXP(exchange.receiver, 150, 'exchange_completed');
      exchange.xpAwarded = true;
      await exchange.save();
    }

    const io = req.app.get('io');
    const otherId = req.user._id.toString() === exchange.sender.toString() ? exchange.receiver : exchange.sender;
    await createNotification(io, {
      recipient: otherId,
      sender: req.user._id,
      type: 'exchange_completed',
      title: 'Exchange Completed! 🏆',
      body: `Your skill exchange has been marked as completed`,
    });

    return ApiResponse.success(res, 200, 'Exchange completed', exchange);
  } catch (error) {
    next(error);
  }
};
