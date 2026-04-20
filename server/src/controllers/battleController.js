const Battle = require('../models/Battle');
const Problem = require('../models/Problem');

// Helper to generate 8-digit code
const generateJoinCode = () => {
    return Math.floor(10000000 + Math.random() * 90000000).toString();
};

// @desc    Create a new battle
// @route   POST /api/battles
// @access  Private
const createBattle = async (req, res) => {
    try {
        const { type } = req.body;

        // Ensure at least one problem exists or get random
        // Get a random problem for now (or selected difficulty)
        const problemCount = await Problem.countDocuments();
        let problem;

        if (problemCount === 0) {
            // Seed a default problem if DB is empty to prevent crashes
            problem = await Problem.create({
                title: 'Two Sum',
                slug: 'two-sum',
                description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
                difficulty: 'Easy',
                starterCode: 'function twoSum(nums, target) {\n  // Write your code here\n}',
                testCases: [
                    { input: '2 7 11 15\n9', output: '0 1' },
                    { input: '3 2 4\n6', output: '1 2' },
                    { input: '3 3\n6', output: '0 1' }
                ]
            });
        } else {
            const random = Math.floor(Math.random() * problemCount);
            problem = await Problem.findOne().skip(random);
        }

        if (!problem) {
            return res.status(404).json({ message: 'No problems found in DB' });
        }

        let joinCode = generateJoinCode();
        // Ensure uniqueness (simple check)
        let exists = await Battle.findOne({ joinCode });
        while (exists) {
            joinCode = generateJoinCode();
            exists = await Battle.findOne({ joinCode });
        }

        const battle = await Battle.create({
            type,
            joinCode,
            problem: problem._id,
            players: [{ user: req.user._id, team: 1 }]
        });

        res.status(201).json(battle);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Join a battle by code
// @route   POST /api/battles/join
// @access  Private
const joinBattle = async (req, res) => {
    try {
        const { joinCode } = req.body;
        const battle = await Battle.findOne({ joinCode });

        if (!battle) {
            return res.status(404).json({ message: 'Battle not found' });
        }

        if (battle.status !== 'WAITING') {
            return res.status(400).json({ message: 'Battle already started or finished' });
        }

        // Check if already joined
        const alreadyJoined = battle.players.find(p => p.user.toString() === req.user._id.toString());
        // DEBUG: Allow joining again for testing purposes if it's the same user but we want to fill slots
        // Ideally we shouldn't allow this in prod, but for local testing it helps.

        if (alreadyJoined) {
            // If already joined, we normally return.
            // But if the user wants to play against themselves for testing, we might want to allow adding a SECOND entry?
            // No, that messes up Unique IDs.
            // We should only return if they are truly already in.
            return res.status(200).json(battle);
        }

        // Add player
        // Simple team assignment logic for now
        const team1Count = battle.players.filter(p => p.team === 1).length;
        const team2Count = battle.players.filter(p => p.team === 2).length;
        const team = team1Count <= team2Count ? 1 : 2;

        battle.players.push({ user: req.user._id, team });
        await battle.save();

        res.status(200).json(battle);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
}

// @desc    Get battle details
// @route   GET /api/battles/:id
// @access  Private
const getBattle = async (req, res) => {
    try {
        const battle = await Battle.findById(req.params.id)
            .populate('players.user', 'username rating')
            .populate('problem');

        if (!battle) {
            return res.status(404).json({ message: 'Battle not found' });
        }
        res.json(battle);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
}

module.exports = { createBattle, joinBattle, getBattle };
