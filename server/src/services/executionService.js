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
        if (!runtime) throw new Error('Unsupported Language');

        const response = await axios.post('https://emkc.org/api/v2/piston/execute', {
            language: runtime.language,
            version: runtime.version,
            files: [
                {
                    content: code
                }
            ],
            stdin: input
        });

        return response.data;
    } catch (error) {
        console.error('Piston Execution Error:', error.message);
        return { run: { output: 'Error executing code: ' + error.message, code: 1 } };
    }
};

module.exports = { executeCode };
