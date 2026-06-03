const User = require('../models/User');
const Post = require('../models/Post');
const ExchangeRequest = require('../models/ExchangeRequest');
const ApiResponse = require('../utils/apiResponse');
const { awardXP } = require('../services/gamificationService');

// @desc    Get user profile
// @route   GET /api/users/:id
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('badges', 'name icon color rarity description')
      .select('-password -emailVerificationOTP -passwordResetOTP');
    if (!user || !user.isActive) return ApiResponse.error(res, 404, 'User not found');
    return ApiResponse.success(res, 200, 'User profile fetched', user);
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile
// @route   PUT /api/users/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name', 'username', 'bio', 'location', 'college', 'website',
      'skillsToTeach', 'skillsToLearn', 'socialLinks', 'availability',
      'timezone', 'notificationSettings', 'coverImage', 'avatar',
    ];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // Check username uniqueness
    if (updates.username) {
      const exists = await User.findOne({ username: updates.username, _id: { $ne: req.user._id } });
      if (exists) return ApiResponse.error(res, 400, 'Username already taken');
    }

    // Check profile completeness
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true })
      .populate('badges', 'name icon color rarity');

    const isComplete = !!(
      user.username && user.bio && user.skillsToTeach.length > 0 && user.skillsToLearn.length > 0
    );
    if (isComplete && !user.isProfileComplete) {
      user.isProfileComplete = true;
      await awardXP(user._id, 100, 'profile_complete');
      await user.save();
    }

    return ApiResponse.success(res, 200, 'Profile updated', user);
  } catch (error) {
    next(error);
  }
};

// @desc    Search users (skill matching)
// @route   GET /api/users/explore
exports.exploreUsers = async (req, res, next) => {
  try {
    const { skill, location, minRating, level, page = 1, limit = 12, q } = req.query;
    const query = { isActive: true, isBanned: false };
    if (req.user) query._id = { $ne: req.user._id };

    if (skill) query['skillsToTeach.name'] = { $regex: skill, $options: 'i' };
    if (location) query.location = { $regex: location, $options: 'i' };
    if (minRating) query.reputationScore = { $gte: parseFloat(minRating) };
    if (level) query['skillsToTeach.level'] = level;
    if (q) query.$text = { $search: q };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(query)
        .select('name username avatar bio skillsToTeach skillsToLearn reputationScore xp level location badges totalSessionsCompleted')
        .populate('badges', 'name icon color rarity')
        .sort({ reputationScore: -1, xp: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      User.countDocuments(query),
    ]);
    return ApiResponse.paginated(res, users, page, limit, total, 'Users fetched');
  } catch (error) {
    next(error);
  }
};

// @desc    Get skill match recommendations
// @route   GET /api/users/recommendations
exports.getRecommendations = async (req, res, next) => {
  try {
    const { getMatches } = require('../services/matchingService');
    const matches = await getMatches(req.user._id);
    return ApiResponse.success(res, 200, 'Recommendations fetched', matches);
  } catch (error) {
    next(error);
  }
};

// @desc    Follow / unfollow user
// @route   POST /api/users/:id/follow
exports.toggleFollow = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return ApiResponse.error(res, 400, 'Cannot follow yourself');
    }
    const target = await User.findById(req.params.id);
    if (!target) return ApiResponse.error(res, 404, 'User not found');

    const isFollowing = req.user.following.includes(req.params.id);
    if (isFollowing) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: req.params.id } });
      await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user._id } });
      return ApiResponse.success(res, 200, 'Unfollowed', { following: false });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: req.params.id } });
      await User.findByIdAndUpdate(req.params.id, { $addToSet: { followers: req.user._id } });
      // Notification
      const io = req.app.get('io');
      const { createNotification } = require('../services/notificationService');
      await createNotification(io, {
        recipient: req.params.id,
        sender: req.user._id,
        type: 'new_follower',
        title: 'New Follower',
        body: `${req.user.name} started following you`,
        link: `/profile/${req.user._id}`,
      });
      return ApiResponse.success(res, 200, 'Following', { following: true });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get leaderboard
// @route   GET /api/users/leaderboard
exports.getLeaderboard = async (req, res, next) => {
  try {
    const { type = 'xp', page = 1, limit = 20 } = req.query;
    const sortField = type === 'sessions' ? 'totalSessionsCompleted' : type === 'reputation' ? 'reputationScore' : 'xp';
    const users = await User.find({ isActive: true, isBanned: false })
      .select('name username avatar xp level reputationScore totalSessionsCompleted badges streak')
      .populate('badges', 'name icon color')
      .sort({ [sortField]: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .lean();
    return ApiResponse.success(res, 200, 'Leaderboard fetched', users);
  } catch (error) {
    next(error);
  }
};

// @desc    Get user stats
// @route   GET /api/users/:id/stats
exports.getUserStats = async (req, res, next) => {
  try {
    const [exchanges, posts] = await Promise.all([
      ExchangeRequest.countDocuments({
        $or: [{ sender: req.params.id }, { receiver: req.params.id }],
        status: 'completed',
      }),
      Post.countDocuments({ author: req.params.id, isDeleted: false }),
    ]);
    const user = await User.findById(req.params.id).select('xp level reputationScore streak totalSessionsCompleted totalHoursTaught totalHoursLearned followerCount');
    return ApiResponse.success(res, 200, 'Stats fetched', { ...user.toObject(), completedExchanges: exchanges, totalPosts: posts });
  } catch (error) {
    next(error);
  }
};
