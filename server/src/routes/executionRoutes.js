const express = require('express');
const router = express.Router();
const { runCode, testCode } = require('../controllers/executionController');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/execute
// @desc    Execute code
// @access  Private
router.post('/', protect, runCode);

// @route   POST /api/execute/test
// @desc    Test code against problem test cases
// @access  Private
router.post('/test', protect, testCode);

module.exports = router;