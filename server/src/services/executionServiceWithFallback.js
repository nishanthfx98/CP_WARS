const axios = require('axios');

// Alternative execution services
const ALTERNATIVE_APIS = [
    {
        name: 'Judge0',
        url: 'https://judge0-ce.p.rapidapi.com/submissions',
        headers: {
            'X-RapidAPI-Key': process.env.JUDGE0_API_KEY || 'demo-key',
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
        }
    }
];

// Language mappings for different APIs
const LANGUAGE_MAPPINGS = {
    piston: {
        javascript: { language: 'javascript', version: '18.15.0' },
        python: { language: 'python', version: '3.10.0' },
        cpp: { language: 'cpp', version: '10.2.0' },
        java: { language: 'java', version: '15.0.2' }
    },
    judge0: {
        javascript: { id: 63 }, // Node.js
        python: { id: 71 },     // Python 3
        cpp: { id: 54 },        // C++ (GCC 9.2.0)
        java: { id: 62 }        // Java (OpenJDK 13.0.1)
    }
};

const executePiston = async (language, code, input) => {
    const runtime = LANGUAGE_MAPPINGS.piston[language];
    if (!runtime) throw new Error(`Unsupported language for Piston: ${language}`);

    const response = await axios.post('https://emkc.org/api/v2/piston/execute', {
        language: runtime.language,
        version: runtime.version,
        files: [{ content: code }],
        stdin: input
    }, {
        timeout: 10000,
        headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'CP-WARS/1.0'
        }
    });

    return {
        run: {
            stdout: response.data.run.stdout || '',
            stderr: response.data.run.stderr || '',
            code: response.data.run.code || 0
        }
    };
};

const executeJudge0 = async (language, code, input) => {
    const langConfig = LANGUAGE_MAPPINGS.judge0[language];
    if (!langConfig) throw new Error(`Unsupported language for Judge0: ${language}`);

    // Submit code
    const submitResponse = await axios.post('https://judge0-ce.p.rapidapi.com/submissions', {
        language_id: langConfig.id,
        source_code: Buffer.from(code).toString('base64'),
        stdin: Buffer.from(input).toString('base64')
    }, {
        headers: ALTERNATIVE_APIS[0].headers
    });

    const token = submitResponse.data.token;
    
    // Poll for result
    let result;
    let attempts = 0;
    const maxAttempts = 10;
    
    do {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        const resultResponse = await axios.get(`https://judge0-ce.p.rapidapi.com/submissions/${token}`, {
            headers: ALTERNATIVE_APIS[0].headers
        });
        result = resultResponse.data;
        attempts++;
    } while (result.status.id <= 2 && attempts < maxAttempts); // Status 1-2 means processing

    return {
        run: {
            stdout: result.stdout ? Buffer.from(result.stdout, 'base64').toString() : '',
            stderr: result.stderr ? Buffer.from(result.stderr, 'base64').toString() : '',
            code: result.status.id === 3 ? 0 : 1 // Status 3 means accepted
        }
    };
};

const executeMockForTesting = async (language, code, input) => {
    console.log('All execution APIs unavailable. Cannot run code.');
    return {
        run: {
            stdout: '',
            stderr: 'Code execution service is currently unavailable. Please try again later.',
            code: 1
        }
    };
};

const executeCodeWithFallback = async (language, code, input) => {
    console.log(`Attempting to execute ${language} code...`);
    
    // Try Piston first
    try {
        console.log('Trying Piston API...');
        return await executePiston(language, code, input);
    } catch (error) {
        console.log('Piston failed:', error.message);
        
        // If Piston fails with 401, try Judge0 (if API key is available)
        if (process.env.JUDGE0_API_KEY && process.env.JUDGE0_API_KEY !== 'demo-key') {
            try {
                console.log('Trying Judge0 API...');
                return await executeJudge0(language, code, input);
            } catch (judge0Error) {
                console.log('Judge0 failed:', judge0Error.message);
            }
        }
        
        // If all APIs fail, use mock execution for testing
        console.log('All APIs failed, using mock execution...');
        return await executeMockForTesting(language, code, input);
    }
};

module.exports = { executeCode: executeCodeWithFallback };