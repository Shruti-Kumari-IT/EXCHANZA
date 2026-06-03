const Session = require('../models/Session');
const ExchangeRequest = require('../models/ExchangeRequest');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const { createNotification } = require('../services/notificationService');
const { awardXP } = require('../services/gamificationService');

// @desc    Schedule a session
exports.scheduleSession = async (req, res, next) => {
  try {
    const { exchangeId, title, description, scheduledAt, duration, meetingLink, platform, skill } = req.body;
    const exchange = await ExchangeRequest.findById(exchangeId);
    if (!exchange) return ApiResponse.error(res, 404, 'Exchange not found');
    if (exchange.status !== 'accepted') return ApiResponse.error(res, 400, 'Exchange must be accepted');
    const isParticipant = [exchange.sender.toString(), exchange.receiver.toString()].includes(req.user._id.toString());
    if (!isParticipant) return ApiResponse.error(res, 403, 'Not authorized');

    const otherId = req.user._id.toString() === exchange.sender.toString() ? exchange.receiver : exchange.sender;
    const session = await Session.create({
      exchange: exchangeId,
      teacher: req.user._id,
      learner: otherId,
      skill,
      title,
      description,
      scheduledAt: new Date(scheduledAt),
      duration: duration || 60,
      meetingLink,
      platform,
    });

    const io = req.app.get('io');
    await createNotification(io, {
      recipient: otherId,
      sender: req.user._id,
      type: 'session_scheduled',
      title: 'Session Scheduled 📅',
      body: `${req.user.name} scheduled a session: ${title}`,
      link: `/sessions/${session._id}`,
    });

    return ApiResponse.success(res, 201, 'Session scheduled', session);
  } catch (error) {
    next(error);
  }
};

// @desc    Get user sessions
exports.getMySessions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { $or: [{ teacher: req.user._id }, { learner: req.user._id }] };
    if (status) query.status = status;

    const [sessions, total] = await Promise.all([
      Session.find(query)
        .populate('teacher', 'name username avatar')
        .populate('learner', 'name username avatar')
        .sort({ scheduledAt: -1 })
        .skip((parseInt(page) - 1) * parseInt(limit))
        .limit(parseInt(limit)),
      Session.countDocuments(query),
    ]);
    return ApiResponse.paginated(res, sessions, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Rate a session
exports.rateSession = async (req, res, next) => {
  try {
    const { rating, review } = req.body;
    const session = await Session.findById(req.params.id);
    if (!session) return ApiResponse.error(res, 404, 'Session not found');
    if (session.status !== 'completed') return ApiResponse.error(res, 400, 'Session not yet completed');

    const isTeacher = session.teacher.toString() === req.user._id.toString();
    const isLearner = session.learner.toString() === req.user._id.toString();
    if (!isTeacher && !isLearner) return ApiResponse.error(res, 403, 'Not a participant');

    if (isTeacher) {
      session.teacherRating = { value: rating, review, ratedAt: new Date() };
    } else {
      session.learnerRating = { value: rating, review, ratedAt: new Date() };
      // Update teacher's reputation
      const teacher = await User.findById(session.teacher);
      if (teacher) {
        const newTotal = teacher.totalReviews + 1;
        teacher.reputationScore = ((teacher.reputationScore * teacher.totalReviews) + rating) / newTotal;
        teacher.totalReviews = newTotal;
        await teacher.save();
      }
    }
    await session.save();
    return ApiResponse.success(res, 200, 'Session rated', session);
  } catch (error) {
    next(error);
  }
};

// @desc    Complete session
exports.completeSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return ApiResponse.error(res, 404, 'Session not found');
    const isParticipant = [session.teacher.toString(), session.learner.toString()].includes(req.user._id.toString());
    if (!isParticipant) return ApiResponse.error(res, 403, 'Not authorized');

    session.status = 'completed';
    if (!session.xpAwarded) {
      await awardXP(session.teacher, 75, 'session_completed');
      await awardXP(session.learner, 50, 'session_completed');
      await User.findByIdAndUpdate(session.teacher, { $inc: { totalSessionsCompleted: 1, totalHoursTaught: session.duration / 60 } });
      await User.findByIdAndUpdate(session.learner, { $inc: { totalSessionsCompleted: 1, totalHoursLearned: session.duration / 60 } });
      session.xpAwarded = true;
    }
    await session.save();
    return ApiResponse.success(res, 200, 'Session completed', session);
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel session
exports.cancelSession = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const session = await Session.findById(req.params.id);
    if (!session) return ApiResponse.error(res, 404, 'Session not found');
    const isParticipant = [session.teacher.toString(), session.learner.toString()].includes(req.user._id.toString());
    if (!isParticipant) return ApiResponse.error(res, 403, 'Not authorized');
    if (session.status !== 'scheduled') return ApiResponse.error(res, 400, 'Session cannot be cancelled');

    session.status = 'cancelled';
    session.cancelledAt = new Date();
    session.cancelReason = reason;
    await session.save();
    return ApiResponse.success(res, 200, 'Session cancelled', session);
  } catch (error) {
    next(error);
  }
};
