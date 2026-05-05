const axios = require('axios');

// Map CP WARS languages to Piston runtime versions
const RUNTIMES = {
    javascript: { language: 'javascript', version: '18.15.0' },
    python: { language: 'python', version: '3.10.0' },
    cpp: { language: 'cpp', version: '10.2.0' },
    java: { language: 'java', version: '15.0.2' }
};

const executeCode = async (language, code, input) => {
    try {
        const runtime = RUNTIMES[language];
        if (!runtime) {
            throw new Error(`Unsupported Language: ${language}`);
        }

        console.log(`Executing ${language} code:`);
        console.log('Code:', code.substring(0, 100) + '...');
        console.log('Input:', input);

        const payload = {
            language: runtime.language,
            version: runtime.version,
            files: [
                {
                    content: code
                }
            ],
            stdin: input
        };

        console.log('Sending request to Piston API...');
        
        const response = await axios.post('https://emkc.org/api/v2/piston/execute', payload, {
            timeout: 10000, // 10 second timeout
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'CP-WARS/1.0'
            }
        });

        console.log('Piston API Response:', response.data);
        return response.data;
        
    } catch (error) {
        console.error('Piston Execution Error Details:');
        console.error('Error message:', error.message);
        console.error('Error response:', error.response?.data);
        console.error('Error status:', error.response?.status);
        
        let errorMessage = 'Code execution failed';
        
        if (error.response?.status === 401) {
            errorMessage = 'Authentication failed with code execution service';
        } else if (error.response?.status === 429) {
            errorMessage = 'Rate limit exceeded. Please try again later';
        } else if (error.code === 'ECONNABORTED') {
            errorMessage = 'Code execution timed out';
        } else if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
        } else {
            errorMessage = error.message;
        }
        
        return { 
            run: { 
                stdout: '',
                stderr: errorMessage,
                output: errorMessage, 
                code: 1 
            } 
        };
    }
};

module.exports = { executeCode };
