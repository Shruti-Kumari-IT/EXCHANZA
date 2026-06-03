const User = require('../models/User');
const ExchangeRequest = require('../models/ExchangeRequest');
const Session = require('../models/Session');
const Community = require('../models/Community');
const Post = require('../models/Post');
const ApiResponse = require('../utils/apiResponse');

exports.getDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers, activeUsers, totalExchanges, completedExchanges,
      totalSessions, totalCommunities, totalPosts,
      newUsersToday, newUsersThisWeek,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      ExchangeRequest.countDocuments(),
      ExchangeRequest.countDocuments({ status: 'completed' }),
      Session.countDocuments(),
      Community.countDocuments(),
      Post.countDocuments({ isDeleted: false }),
      User.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }),
      User.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
    ]);

    // Growth chart data (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const topSkills = await User.aggregate([
      { $unwind: '$skillsToTeach' },
      { $group: { _id: '$skillsToTeach.name', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    return ApiResponse.success(res, 200, 'Admin dashboard', {
      stats: { totalUsers, activeUsers, totalExchanges, completedExchanges, totalSessions, totalCommunities, totalPosts, newUsersToday, newUsersThisWeek },
      userGrowth,
      topSkills,
    });
  } catch (error) {
    next(error);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, q, isBanned } = req.query;
    const query = {};
    if (q) query.$text = { $search: q };
    if (isBanned !== undefined) query.isBanned = isBanned === 'true';

    const [users, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 }).skip((parseInt(page) - 1) * parseInt(limit)).limit(parseInt(limit)),
      User.countDocuments(query),
    ]);
    return ApiResponse.paginated(res, users, page, limit, total);
  } catch (error) {
    next(error);
  }
};

exports.banUser = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isBanned: true, banReason: reason }, { new: true });
    if (!user) return ApiResponse.error(res, 404, 'User not found');
    return ApiResponse.success(res, 200, 'User banned', user);
  } catch (error) {
    next(error);
  }
};

exports.unbanUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isBanned: false, banReason: '' }, { new: true });
    if (!user) return ApiResponse.error(res, 404, 'User not found');
    return ApiResponse.success(res, 200, 'User unbanned', user);
  } catch (error) {
    next(error);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    await Post.findByIdAndUpdate(req.params.id, { isDeleted: true });
    return ApiResponse.success(res, 200, 'Post deleted');
  } catch (error) {
    next(error);
  }
};
