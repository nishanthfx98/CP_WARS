const { executeCode } = require('../services/executionServiceWithFallback');

// @desc    Execute code
// @route   POST /api/execute
// @access  Private
const runCode = async (req, res) => {
    try {
        const { language, code, input } = req.body;

        if (!language || !code) {
            return res.status(400).json({ 
                message: 'Language and code are required' 
            });
        }

        const result = await executeCode(language, code, input || '');
        
        res.json({
            success: true,
            output: result.run.stdout || result.run.output || '',
            error: result.run.stderr || '',
            exitCode: result.run.code || 0
        });

    } catch (error) {
        console.error('Code execution error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Code execution failed',
            error: error.message 
        });
    }
};

// @desc    Test code against problem test cases
// @route   POST /api/execute/test
// @access  Private
const testCode = async (req, res) => {
    try {
        const { language, code, problemId } = req.body;

        if (!language || !code || !problemId) {
            return res.status(400).json({ 
                message: 'Language, code, and problemId are required' 
            });
        }

        const Problem = require('../models/Problem');
        const problem = await Problem.findById(problemId);

        if (!problem) {
            return res.status(404).json({ message: 'Problem not found' });
        }

        const results = [];
        let passedTests = 0;

        for (let i = 0; i < problem.testCases.length; i++) {
            const testCase = problem.testCases[i];
            const result = await executeCode(language, code, testCase.input);
            
            const output = (result.run.stdout || result.run.output || '').trim();
            const expectedOutput = testCase.output.trim();
            const passed = output === expectedOutput;
            
            if (passed) passedTests++;

            results.push({
                testCase: i + 1,
                input: testCase.input,
                expectedOutput: expectedOutput,
                actualOutput: output,
                passed: passed,
                error: result.run.stderr || ''
            });
        }

        res.json({
            success: true,
            totalTests: problem.testCases.length,
            passedTests: passedTests,
            allPassed: passedTests === problem.testCases.length,
            results: results
        });

    } catch (error) {
        console.error('Code testing error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Code testing failed',
            error: error.message 
        });
    }
};

module.exports = { runCode, testCode };