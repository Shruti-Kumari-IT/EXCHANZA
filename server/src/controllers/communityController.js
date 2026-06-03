const Community = require('../models/Community');
const Post = require('../models/Post');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const { awardXP } = require('../services/gamificationService');

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// @desc    Create community
exports.createCommunity = async (req, res, next) => {
  try {
    const { name, description, category, tags, rules, isPublic } = req.body;
    const slug = slugify(name) + '-' + Date.now().toString(36);
    const community = await Community.create({
      name, slug, description, category, tags, rules, isPublic,
      creator: req.user._id,
      members: [req.user._id],
    });
    await User.findByIdAndUpdate(req.user._id, { $inc: { xp: 25 } });
    return ApiResponse.success(res, 201, 'Community created', community);
  } catch (error) {
    next(error);
  }
};

// @desc    Get communities
exports.getCommunities = async (req, res, next) => {
  try {
    const { category, q, page = 1, limit = 12 } = req.query;
    const query = {};
    if (category) query.category = category;
    if (q) query.$text = { $search: q };

    const [communities, total] = await Promise.all([
      Community.find(query)
        .populate('creator', 'name username avatar')
        .sort({ memberCount: -1 })
        .skip((parseInt(page) - 1) * parseInt(limit))
        .limit(parseInt(limit)),
      Community.countDocuments(query),
    ]);
    return ApiResponse.paginated(res, communities, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single community
exports.getCommunity = async (req, res, next) => {
  try {
    const community = await Community.findOne({ $or: [{ _id: req.params.id }, { slug: req.params.id }] })
      .populate('creator', 'name username avatar')
      .populate('moderators', 'name username avatar');
    if (!community) return ApiResponse.error(res, 404, 'Community not found');
    return ApiResponse.success(res, 200, 'Community fetched', community);
  } catch (error) {
    next(error);
  }
};

// @desc    Join/Leave community
exports.toggleMembership = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) return ApiResponse.error(res, 404, 'Community not found');
    const isMember = community.members.includes(req.user._id);
    if (isMember) {
      await Community.findByIdAndUpdate(req.params.id, {
        $pull: { members: req.user._id },
        $inc: { memberCount: -1 },
      });
      return ApiResponse.success(res, 200, 'Left community', { member: false });
    } else {
      await Community.findByIdAndUpdate(req.params.id, {
        $addToSet: { members: req.user._id },
        $inc: { memberCount: 1 },
      });
      return ApiResponse.success(res, 200, 'Joined community', { member: true });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create post in community
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, type, tags, skillTags, images } = req.body;
    const community = await Community.findById(req.params.communityId);
    if (!community) return ApiResponse.error(res, 404, 'Community not found');
    if (!community.members.includes(req.user._id) && !community.isPublic) {
      return ApiResponse.error(res, 403, 'Must be a member to post');
    }
    const post = await Post.create({
      author: req.user._id,
      community: req.params.communityId,
      title, content, type, tags, skillTags, images,
    });
    await Community.findByIdAndUpdate(req.params.communityId, { $inc: { postCount: 1 } });
    await awardXP(req.user._id, 15, 'post_created');
    const populated = await post.populate('author', 'name username avatar');
    return ApiResponse.success(res, 201, 'Post created', populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Get posts
exports.getPosts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type } = req.query;
    const query = { isDeleted: false };
    if (req.params.communityId) query.community = req.params.communityId;
    if (type) query.type = type;

    const [posts, total] = await Promise.all([
      Post.find(query)
        .populate('author', 'name username avatar xp level')
        .sort({ createdAt: -1 })
        .skip((parseInt(page) - 1) * parseInt(limit))
        .limit(parseInt(limit)),
      Post.countDocuments(query),
    ]);
    return ApiResponse.paginated(res, posts, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Like/Unlike post
exports.toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return ApiResponse.error(res, 404, 'Post not found');
    const liked = post.likes.includes(req.user._id);
    if (liked) {
      post.likes.pull(req.user._id);
      post.likeCount = Math.max(0, post.likeCount - 1);
    } else {
      post.likes.push(req.user._id);
      post.likeCount += 1;
      await awardXP(post.author, 2, 'post_liked');
    }
    await post.save();
    return ApiResponse.success(res, 200, liked ? 'Unliked' : 'Liked', { liked: !liked, likeCount: post.likeCount });
  } catch (error) {
    next(error);
  }
};

// @desc    Comment on post
exports.addComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    const post = await Post.findByIdAndUpdate(
      req.params.postId,
      { $push: { comments: { author: req.user._id, content } }, $inc: { commentCount: 1 } },
      { new: true }
    ).populate('comments.author', 'name username avatar');
    if (!post) return ApiResponse.error(res, 404, 'Post not found');
    return ApiResponse.success(res, 201, 'Comment added', post.comments[post.comments.length - 1]);
  } catch (error) {
    next(error);
  }
};
