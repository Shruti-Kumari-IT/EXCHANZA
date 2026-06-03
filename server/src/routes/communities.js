const express = require('express');
const router = express.Router();
const { createCommunity, getCommunities, getCommunity, toggleMembership, createPost, getPosts, toggleLike, addComment } = require('../controllers/communityController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, getCommunities);
router.post('/', protect, createCommunity);
router.get('/:id', optionalAuth, getCommunity);
router.post('/:id/join', protect, toggleMembership);
router.get('/:communityId/posts', optionalAuth, getPosts);
router.post('/:communityId/posts', protect, createPost);
router.post('/posts/:postId/like', protect, toggleLike);
router.post('/posts/:postId/comments', protect, addComment);

module.exports = router;
