const User = require('../models/User');
const Battle = require('../models/Battle');

// @desc    Get leaderboard
// @route   GET /api/users/leaderboard
// @access  Public
const getLeaderboard = async (req, res) => {
    try {
        // Get top 50 users sorted by rating (descending)
        const users = await User.find({})
            .select('username rating stats')
            .sort({ rating: -1 })
            .limit(50);
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get user profile by username
// @route   GET /api/users/:username
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findOne({ username: req.params.username })
            .select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get recent battles
        const battles = await Battle.find({ 'players.user': user._id })
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('problem', 'title difficulty');

        res.json({
            user,
            recentBattles: battles
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { getLeaderboard, getUserProfile };
