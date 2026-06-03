const express = require('express');
const router = express.Router();
const { getCategories, getPopularSkills, searchSkills } = require('../controllers/skillController');

router.get('/categories', getCategories);
router.get('/popular', getPopularSkills);
router.get('/search', searchSkills);

module.exports = router;
