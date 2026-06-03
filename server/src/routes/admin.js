const express = require('express');
const router = express.Router();
const { getDashboard, getUsers, banUser, unbanUser, deletePost } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.patch('/users/:id/ban', banUser);
router.patch('/users/:id/unban', unbanUser);
router.delete('/posts/:id', deletePost);

module.exports = router;
