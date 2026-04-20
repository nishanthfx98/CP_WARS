const axios = require('axios');

const API_URL = 'http://127.0.0.1:5000/api';

const createUser = async (name) => {
    const username = `user_${name}_${Date.now()}`;
    const email = `${username}@test.com`;
    const password = 'password123';
    try {
        const res = await axios.post(`${API_URL}/auth/register`, { username, email, password });
        return res.data.token;
    } catch (e) {
        console.error(`Failed to create ${name}:`, e.message);
        throw e;
    }
};

const run = async () => {
    try {
        console.log('1. Creating Users...');
        const token1 = await createUser('P1');
        const token2 = await createUser('P2');
        console.log('   Users Created.');

        console.log('2. P1 Creating Battle...');
        const battleRes = await axios.post(`${API_URL}/battles`,
            { type: '1v1' },
            { headers: { Authorization: `Bearer ${token1}` } }
        );
        const battleId = battleRes.data._id;
        const joinCode = battleRes.data.joinCode;
        console.log(`   Battle Created. ID: ${battleId}, Code: ${joinCode}`);

        console.log('3. P2 Joining Battle...');
        await axios.post(`${API_URL}/battles/join`,
            { joinCode },
            { headers: { Authorization: `Bearer ${token2}` } }
        );
        console.log('   P2 Joined via API.');

        // 4. Verification Check
        console.log('4. Checking Battle Status via API...');
        // We need to fetch the battle status. 
        // Note: The STATUS update happens via SOCKET interaction in the current implementation!
        // The API join does NOT update status to ACTIVE. The socket 'join_battle' event does.
        // So this test script confirms the API part works (2 players in DB).

        const checkRes = await axios.get(`${API_URL}/battles/${battleId}`, {
            headers: { Authorization: `Bearer ${token1}` }
        });

        const players = checkRes.data.players;
        console.log(`   Player Count in DB: ${players.length}`);

        if (players.length === 2) {
            console.log('   SUCCESS: Both players are in the database.');
            console.log('   NOTE: Game Start is triggered by Socket connection. If this passes, the issue is likely Socket or "Same User" usage.');
        } else {
            console.error('   FAILURE: Player count is ' + players.length);
        }

    } catch (e) {
        console.error('FATAL:', e.message);
        if (e.response) console.error(e.response.data);
    }
};

run();
