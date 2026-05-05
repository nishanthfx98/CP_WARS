const Battle = require('../models/Battle');
const { executeCode } = require('../services/executionServiceWithFallback');
const Problem = require('../models/Problem');

const battleHandler = (io, socket) => {
    const joinBattle = async (battleId) => {
        socket.join(battleId);
        console.log(`User ${socket.user.username} (${socket.id}) joined battle ${battleId}`);

        try {
            const battle = await Battle.findById(battleId).populate('players.user');
            if (!battle) return;

            // Emit update to all to catch up status
            io.to(battleId).emit('battle_updated', battle);

            // Check if full
            const playerCount = battle.players.length;
            const requiredPlayers = battle.type === '1v1' ? 2 : battle.type === '2v2' ? 4 : 8;

            console.log(`Socket Join: Battle ${battleId} | User: ${socket.user.username} | Players: ${playerCount}/${requiredPlayers}`);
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
            console.error('Join battle error:', error);
        }
    };

    const leaveBattle = (battleId) => {
        socket.leave(battleId);
    };

    const sendMessage = ({ battleId, message, username }) => {
        io.to(battleId).emit('message_received', {
            user: socket.user.username,
            text: message
        });
    };

    // Run Code (Test against example case)
    const runCode = async ({ battleId, code, language, problemId }) => {
        try {
            console.log(`User ${socket.user.username} running code in battle ${battleId}`);
            
            const problem = await Problem.findById(problemId);
            if (!problem) {
                socket.emit('execution_result', {
                    type: 'run',
                    success: false,
                    output: 'Problem not found'
                });
                return;
            }

            // Use first test case as sample
            const testCase = problem.testCases[0];
            console.log('Executing code with input:', testCase.input);
            
            const result = await executeCode(language, code, testCase.input);
            console.log('Execution result:', result);

            const output = result.run.stdout || result.run.output || '';
            const error = result.run.stderr || '';

            socket.emit('execution_result', {
                type: 'run',
                output: error ? `Error: ${error}` : `Output: ${output}\n\nExpected: ${testCase.output}`,
                success: result.run.code === 0 && !error,
                expected: testCase.output
            });
        } catch (error) {
            console.error('Run code error:', error);
            socket.emit('execution_result', { 
                type: 'run', 
                success: false, 
                output: `Error executing code: ${error.message}` 
            });
        }
    };

    // Submit Code (Validate against all cases)
    const submitCode = async ({ battleId, code, language, problemId, userId }) => {
        try {
            console.log(`User ${socket.user.username} submitting code in battle ${battleId}`);
            
            const problem = await Problem.findById(problemId);
            const battle = await Battle.findById(battleId);

            if (!problem || !battle) {
                socket.emit('execution_result', {
                    type: 'submit',
                    success: false,
                    output: 'Problem or battle not found'
                });
                return;
            }

            let allPassed = true;
            let failedReason = '';
            let passedTests = 0;

            for (let i = 0; i < problem.testCases.length; i++) {
                const tc = problem.testCases[i];
                const result = await executeCode(language, code, tc.input);
                const output = (result.run.stdout || result.run.output || '').trim();
                const expectedOutput = tc.output.trim();
                
                if (result.run.code !== 0 || output !== expectedOutput) {
                    allPassed = false;
                    failedReason = `Failed on test case ${i + 1}:\nInput: ${tc.input}\nExpected: ${expectedOutput}\nGot: ${output}`;
                    if (result.run.stderr) {
                        failedReason += `\nError: ${result.run.stderr}`;
                    }
                    break;
                } else {
                    passedTests++;
                }
            }

            if (allPassed) {
                // Update Battle Status
                battle.status = 'FINISHED';
                battle.winnerTeam = battle.players.find(p => p.user.toString() === socket.user._id.toString()).team;
                await battle.save();

                // Broadcast Win
                io.to(battleId).emit('battle_finished', {
                    winnerId: socket.user._id,
                    message: `${socket.user.username} WINS!`
                });
            } else {
                socket.emit('execution_result', {
                    type: 'submit',
                    success: false,
                    output: `${failedReason}\n\nPassed: ${passedTests}/${problem.testCases.length} test cases`
                });
            }

        } catch (error) {
            console.error('Submit code error:', error);
            socket.emit('execution_result', { 
                type: 'submit', 
                success: false, 
                output: `Error executing code: ${error.message}` 
            });
        }
    };

    const forfeitBattle = async ({ battleId, userId }) => {
        try {
            const battle = await Battle.findById(battleId);
            if (!battle || battle.status !== 'ACTIVE') return;

            const player = battle.players.find(p => p.user.toString() === socket.user._id.toString());
            if (!player) return;

            // Determine winner (Opposite Team)
            const winnerTeam = player.team === 1 ? 2 : 1;

            battle.status = 'FINISHED';
            battle.winnerTeam = winnerTeam;
            await battle.save();

            io.to(battleId).emit('battle_finished', {
                message: `${socket.user.username} surrendered! Team ${winnerTeam} Wins!`,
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
