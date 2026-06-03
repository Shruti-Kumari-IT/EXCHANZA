const express = require('express');
const router = express.Router();
const { getConversations, getMessages, sendMessage, createOrGetConversation } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getConversations);
router.post('/conversation', createOrGetConversation);
router.get('/:conversationId', getMessages);
router.post('/:conversationId', sendMessage);

module.exports = router;
