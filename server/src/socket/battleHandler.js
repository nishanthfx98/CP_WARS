const Battle = require('../models/Battle');
const { executeCode } = require('../services/executionService');
const Problem = require('../models/Problem');

const battleHandler = (io, socket) => {
    const joinBattle = async (battleId) => {
        socket.join(battleId);
        console.log(`User ${socket.id} joined battle ${battleId}`);

        try {
            const battle = await Battle.findById(battleId).populate('players.user');
            if (!battle) return;

            // Emit update to all to catch up status
            io.to(battleId).emit('battle_updated', battle);

            // Check if full
            const playerCount = battle.players.length;
            const requiredPlayers = battle.type === '1v1' ? 2 : battle.type === '2v2' ? 4 : 8;

            console.log(`Socket Join: Battle ${battleId} | User: ${socket.id} | Players: ${playerCount}/${requiredPlayers}`);
            battle.players.forEach(p => console.log(` - Player: ${p.user.username} (${p.user._id})`));

            if (playerCount >= requiredPlayers && battle.status === 'WAITING') {
                console.log('STARTING BATTLE SEQUENCE...');
                // START SEQUENCE
                battle.status = 'ACTIVE';
                await battle.save();

                // Countdown
                let countdown = 3;
                io.to(battleId).emit('battle_countdown', countdown);

                const interval = setInterval(() => {
                    countdown--;
                    if (countdown > 0) {
                        io.to(battleId).emit('battle_countdown', countdown);
                    } else {
                        clearInterval(interval);
                        io.to(battleId).emit('battle_started', battle);
                    }
                }, 1000);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const leaveBattle = (battleId) => {
        socket.leave(battleId);
    };

    const sendMessage = ({ battleId, message, username }) => {
        io.to(battleId).emit('message_received', {
            user: username,
            text: message
        });
    };

    // Run Code (Test against example case)
    const runCode = async ({ battleId, code, language, problemId }) => {
        try {
            const problem = await Problem.findById(problemId);
            if (!problem) return;

            // Use first test case as sample
            const testCase = problem.testCases[0];
            const result = await executeCode(language, code, testCase.input);

            socket.emit('execution_result', {
                type: 'run',
                output: result.run.output,
                success: result.run.code === 0,
                expected: testCase.output
            });
        } catch (error) {
            console.error(error);
            socket.emit('execution_result', { type: 'run', success: false, output: 'Server Error' });
        }
    };

    // Submit Code (Validate against all cases)
    const submitCode = async ({ battleId, code, language, problemId, userId }) => {
        try {
            const problem = await Problem.findById(problemId);
            const battle = await Battle.findById(battleId);

            if (!problem || !battle) return;

            let allPassed = true;
            let failedReason = '';

            for (const tc of problem.testCases) {
                const result = await executeCode(language, code, tc.input);
                if (result.run.code !== 0 || result.run.output.trim() !== tc.output.trim()) {
                    allPassed = false;
                    failedReason = `Failed on input: ${tc.input}. Expected: ${tc.output}. Got: ${result.run.output}`;
                    break;
                }
            }

            if (allPassed) {
                // Update Battle Status
                battle.status = 'FINISHED';
                battle.winnerTeam = battle.players.find(p => p.user.toString() === userId).team;
                await battle.save();

                // Broadcast Win
                io.to(battleId).emit('battle_finished', {
                    winnerId: userId,
                    message: 'VICTORY!'
                });
            } else {
                socket.emit('execution_result', {
                    type: 'submit',
                    success: false,
                    output: failedReason
                });
            }

        } catch (error) {
            console.error(error);
            socket.emit('execution_result', { type: 'submit', success: false, output: 'Server Error' });
        }
    };

    const forfeitBattle = async ({ battleId, userId }) => {
        try {
            const battle = await Battle.findById(battleId);
            if (!battle || battle.status !== 'ACTIVE') return;

            const player = battle.players.find(p => p.user.toString() === userId);
            if (!player) return;

            // Determine winner (Opposite Team)
            // Assuming 2 teams for now (1 and 2) from logic
            const winnerTeam = player.team === 1 ? 2 : 1;

            battle.status = 'FINISHED';
            battle.winnerTeam = winnerTeam;
            await battle.save();

            io.to(battleId).emit('battle_finished', {
                message: `Player ${userId} surrendered! Team ${winnerTeam} Wins!`,
                winnerTeam: winnerTeam
            });

        } catch (error) {
            console.error('Surrender Error:', error);
        }
    };

    socket.on('join_battle', joinBattle);
    socket.on('leave_battle', leaveBattle);
    socket.on('send_message', sendMessage);
    socket.on('run_code', runCode);
    socket.on('submit_code', submitCode);
    socket.on('forfeit_battle', forfeitBattle);
};

module.exports = battleHandler;
