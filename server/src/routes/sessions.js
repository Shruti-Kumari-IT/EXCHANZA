const express = require('express');
const router = express.Router();
const { scheduleSession, getMySessions, rateSession, completeSession, cancelSession } = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', scheduleSession);
router.get('/', getMySessions);
router.patch('/:id/complete', completeSession);
router.patch('/:id/rate', rateSession);
router.patch('/:id/cancel', cancelSession);

module.exports = router;
