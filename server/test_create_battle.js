const axios = require('axios');

const API_URL = 'http://127.0.0.1:5000/api';

const runTest = async () => {
    try {
        console.log('1. Registering Test User...');
        const username = `test_${Date.now()}`;
        const email = `${username}@example.com`;
        const password = 'password123';

        const authRes = await axios.post(`${API_URL}/auth/register`, {
            username,
            email,
            password
        });

        const token = authRes.data.token;
        console.log('   Success! Token received.');

        console.log('2. Creating Battle (1v1)...');
        const battleRes = await axios.post(`${API_URL}/battles`,
            { type: '1v1' },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        console.log('   Success! Battle Created.');
        console.log('   Battle ID:', battleRes.data._id);
        console.log('   Join Code:', battleRes.data.joinCode);
        console.log('   Problem ID:', battleRes.data.problem);

    } catch (error) {
        console.error('!!! TEST FAILED !!!');
        console.error('Stack:', error.stack);
        if (error.code) console.error('Code:', error.code);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error Message:', error.message);
        }
    }
};

runTest();
