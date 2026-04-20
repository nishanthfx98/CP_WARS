const mongoose = require('mongoose');

const battleSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['1v1', '2v2', '4v4'],
        required: true
    },
    joinCode: {
        type: String,
        required: true,
        unique: true
    },
    status: {
        type: String,
        enum: ['WAITING', 'ACTIVE', 'FINISHED'],
        default: 'WAITING'
    },
    players: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        team: { type: Number, default: 1 }, // 1 or 2
        socketId: { type: String },
        finished: { type: Boolean, default: false }
    }],
    problem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem'
    },
    winnerTeam: {
        type: Number, // 1 or 2
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Battle', battleSchema);
