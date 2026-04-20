const ProblemView = ({ problem }) => {
    if (!problem) return <div className="text-gray-500 p-4">Loading problem...</div>;

    return (
        <div className="h-full flex flex-col glass-panel border-r border-gray-800 rounded-none overflow-hidden">
            <div className="p-6 border-b border-gray-800 bg-gray-900/50">
                <div className="flex justify-between items-start mb-4">
                    <h2 className="text-2xl font-black text-white tracking-tight">{problem.title}</h2>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border ${problem.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400 border-green-500/50' :
                        problem.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/50' :
                            'bg-red-500/10 text-red-400 border-red-500/50'
                        }`}>
                        {problem.difficulty}
                    </span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8 bg-black/20">
                {/* Description */}
                <div className="prose prose-invert max-w-none">
                    <div className="text-gray-300 leading-relaxed space-y-4 whitespace-pre-wrap font-sans text-sm">
                        {problem.description}
                    </div>
                </div>

                {/* Examples */}
                {problem.examples && problem.examples.length > 0 && (
                    <div className="space-y-6">
                        {problem.examples.map((ex, idx) => (
                            <div key={idx} className="space-y-2">
                                <h3 className="text-sm font-bold text-white">Example {idx + 1}:</h3>
                                <div className="border-l-2 border-gray-700 pl-4 space-y-2">
                                    <div className="font-mono text-sm">
                                        <span className="text-gray-400 font-bold">Input:</span> <span className="text-gray-300">{ex.input}</span>
                                    </div>
                                    <div className="font-mono text-sm">
                                        <span className="text-gray-400 font-bold">Output:</span> <span className="text-gray-300">{ex.output}</span>
                                    </div>
                                    {ex.explanation && (
                                        <div className="font-mono text-sm">
                                            <span className="text-gray-400 font-bold">Explanation:</span> <span className="text-gray-400">{ex.explanation}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Constraints */}
                {problem.constraints && problem.constraints.length > 0 && (
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest border-l-4 border-neon-purple pl-3">Constraints</h3>
                        <ul className="list-disc list-inside space-y-1 text-gray-400 font-mono text-xs bg-gray-900/50 p-4 rounded-lg border border-gray-800">
                            {problem.constraints.map((c, idx) => (
                                <li key={idx}>{c}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProblemView;
