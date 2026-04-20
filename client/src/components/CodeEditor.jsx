import Editor from '@monaco-editor/react';

const CodeEditor = ({ code, setCode, language, setLanguage }) => {
    const handleEditorChange = (value) => {
        setCode(value);
    };

    return (
        <div className="h-full flex flex-col bg-gray-900">
            <div className="bg-gray-800 px-4 py-2 border-b border-gray-700 flex justify-between items-center">
                <span className="text-gray-400 text-sm font-mono">
                    {language === 'javascript' ? 'main.js' : language === 'cpp' ? 'main.cpp' : language === 'python' ? 'main.py' : 'Main.java'}
                </span>
                <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-gray-700 text-white text-xs p-1 rounded border-none focus:ring-0 cursor-pointer"
                >
                    <option value="javascript">JavaScript</option>
                    <option value="cpp">C++</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                </select>
            </div>
            <div className="flex-1">
                <Editor
                    height="100%"
                    language={language === 'c' ? 'cpp' : language} // Monaco uses 'cpp' for C++
                    value={code}
                    onChange={handleEditorChange}
                    theme="vs-dark"
                    options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                    }}
                />
            </div>
        </div>
    );
};

export default CodeEditor;
