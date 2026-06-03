const Conversation = require('../models/Message');
const ApiResponse = require('../utils/apiResponse');

// @desc    Get all conversations
exports.getConversations = async (req, res, next) => {
  try {
    const convs = await Conversation.find({ participants: req.user._id, isActive: true })
      .populate('participants', 'name username avatar')
      .select('participants lastMessage unreadCount exchangeRequest updatedAt')
      .sort({ 'lastMessage.timestamp': -1 })
      .lean();
    return ApiResponse.success(res, 200, 'Conversations fetched', convs);
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages for a conversation
exports.getMessages = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const conv = await Conversation.findOne({
      _id: req.params.conversationId,
      participants: req.user._id,
    }).populate('participants', 'name username avatar');
    if (!conv) return ApiResponse.error(res, 404, 'Conversation not found');

    const total = conv.messages.length;
    const start = Math.max(0, total - parseInt(page) * parseInt(limit));
    const end = total - (parseInt(page) - 1) * parseInt(limit);
    const messages = conv.messages.slice(start, end).reverse();

    // Mark messages as read
    await Conversation.updateOne(
      { _id: conv._id },
      { $set: { 'unreadCount.$[elem].count': 0 } },
      { arrayFilters: [{ 'elem.user': req.user._id }] }
    );

    return ApiResponse.paginated(res, { conversation: conv, messages }, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message (REST fallback)
exports.sendMessage = async (req, res, next) => {
  try {
    const { content, type = 'text', fileUrl, fileName } = req.body;
    const conv = await Conversation.findOne({
      _id: req.params.conversationId,
      participants: req.user._id,
    });
    if (!conv) return ApiResponse.error(res, 404, 'Conversation not found');

    const msg = { sender: req.user._id, content, type, fileUrl, fileName };
    conv.messages.push(msg);
    conv.lastMessage = { content, sender: req.user._id, timestamp: new Date(), type };

    // Increment unread for other participants
    const others = conv.participants.filter(p => p.toString() !== req.user._id.toString());
    others.forEach(userId => {
      const existing = conv.unreadCount.find(u => u.user.toString() === userId.toString());
      if (existing) existing.count += 1;
      else conv.unreadCount.push({ user: userId, count: 1 });
    });

    await conv.save();
    const newMsg = conv.messages[conv.messages.length - 1];
    return ApiResponse.success(res, 201, 'Message sent', newMsg);
  } catch (error) {
    next(error);
  }
};

// @desc    Create or get conversation
exports.createOrGetConversation = async (req, res, next) => {
  try {
    const { userId } = req.body;
    let conv = await Conversation.findOne({
      participants: { $all: [req.user._id, userId], $size: 2 },
    }).populate('participants', 'name username avatar');

    if (!conv) {
      conv = await Conversation.create({ participants: [req.user._id, userId] });
      conv = await conv.populate('participants', 'name username avatar');
    }
    return ApiResponse.success(res, 200, 'Conversation ready', conv);
  } catch (error) {
    next(error);
  }
};
