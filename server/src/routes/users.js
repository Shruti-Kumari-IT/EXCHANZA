const express = require('express');
const router = express.Router();
const { getUser, updateProfile, exploreUsers, getRecommendations, toggleFollow, getLeaderboard, getUserStats } = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/explore', optionalAuth, exploreUsers);
router.get('/leaderboard', getLeaderboard);
router.get('/recommendations', protect, getRecommendations);
router.put('/profile', protect, updateProfile);
router.get('/:id/stats', getUserStats);
router.get('/:id', optionalAuth, getUser);
router.post('/:id/follow', protect, toggleFollow);

module.exports = router;
