const express = require('express');
const router = express.Router();
const { createBattle, joinBattle, getBattle } = require('../controllers/battleController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createBattle);
router.post('/join', protect, joinBattle);
router.get('/:id', protect, getBattle);

module.exports = router;
