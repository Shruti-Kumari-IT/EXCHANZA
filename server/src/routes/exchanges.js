const express = require('express');
const router = express.Router();
const { sendRequest, respondToRequest, getMyExchanges, getExchange, completeExchange } = require('../controllers/exchangeController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', sendRequest);
router.get('/', getMyExchanges);
router.get('/:id', getExchange);
router.patch('/:id/respond', respondToRequest);
router.patch('/:id/complete', completeExchange);

module.exports = router;
