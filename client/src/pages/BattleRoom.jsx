import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ProblemView from '../components/ProblemView';
import CodeEditor from '../components/CodeEditor';
import Chat from '../components/Chat';
import SocketContext from '../context/SocketContext';
import AuthContext from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';

const BattleRoom = () => {
    const { id } = useParams();
    const [problem, setProblem] = useState(null);
    const [code, setCode] = useState('// Write your solution here\n');
    const [language, setLanguage] = useState('javascript');
    const [messages, setMessages] = useState([]);

    // New States
    const [battle, setBattle] = useState(null);
    const [status, setStatus] = useState('WAITING'); // WAITING, STARTING, ACTIVE, FINISHED
    const [countdown, setCountdown] = useState(null);
    const [activeTab, setActiveTab] = useState('output'); // 'chat' or 'output'
    const [executionOutput, setExecutionOutput] = useState(null); // { type: 'run'|'submit', success, output }

    const { socket } = useContext(SocketContext);
    const { user } = useContext(AuthContext);

    // Fetch Battle Data
    useEffect(() => {
        const fetchBattle = async () => {
            try {
                const res = await api.get(`/battles/${id}`);
                setBattle(res.data);
                setProblem(res.data.problem);
                setStatus(res.data.status); // Set initial status
            } catch (error) {
                console.error(error);
                toast.error('Failed to load battle');
            }
        };
        fetchBattle();
    }, [id]);

    // Socket Integration
    useEffect(() => {
        if (!socket || !user) return;

        socket.emit('join_battle', id);

        socket.on('message_received', (data) => {
            setMessages((prev) => [...prev, data]);
        });

        // Setup Battle Update Listeners
        socket.on('battle_updated', (updatedBattle) => {
            setBattle(updatedBattle);
            setStatus(updatedBattle.status);
        });

        socket.on('battle_countdown', (count) => {
            setStatus('STARTING');
            setCountdown(count);
        });

        socket.on('battle_started', (updatedBattle) => {
            setStatus('ACTIVE');
            setBattle(updatedBattle);
            setCountdown(null);
            toast.success('Battle Started! GO!');
        });

        socket.on('execution_result', (data) => {
            setExecutionOutput(data);
            if (data.type === 'run') {
                if (data.success) {
                    toast.success('Run Success');
                } else {
                    toast.error('Run Failed');
                }
            } else if (data.type === 'submit') {
                if (!data.success) {
                    toast.error('Submission Failed');
                }
            }
            setActiveTab('output'); // Switch to output on result
        });

        socket.on('battle_finished', (data) => {
            setStatus('FINISHED');
            toast.success(`${data.message}`);
        });

        return () => {
            socket.emit('leave_battle', id);
            socket.off('message_received');
            socket.off('battle_updated');
            socket.off('battle_countdown');
            socket.off('battle_started');
            socket.off('execution_result');
            socket.off('battle_finished');
        };
    }, [socket, id, user]);

    const handleSendMessage = (text) => {
        if (socket && user) {
            socket.emit('send_message', { battleId: id, message: text, username: user.username });
        }
    };

    const handleRun = () => {
        if (!socket || !problem) return;
        setExecutionOutput({ type: 'info', output: 'Running code...' });
        setActiveTab('output');
        socket.emit('run_code', {
            battleId: id,
            code,
            language,
            problemId: problem._id
        });
    };

    const handleSubmit = () => {
        if (!socket || !problem) return;
        setExecutionOutput({ type: 'info', output: 'Submitting code...' });
        setActiveTab('output');
        socket.emit('submit_code', {
            battleId: id,
            code,
            language,
            problemId: problem._id,
            userId: user._id
        });
    };

    const handleSurrender = () => {
        if (confirm('Are you sure you want to surrender? Your team will forfeit properly.')) {
            socket.emit('forfeit_battle', { battleId: id, userId: user._id });
        }
    };

    // UI RENDER HELPERS
    if (status === 'WAITING') {
        // ... (rest of waiting logic)
        return (
            <div className="h-[calc(100vh-64px)] flex flex-col items-center justify-center relative overflow-hidden bg-gray-950">
                {/* Background Grid Animation */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>

                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="glass-panel p-12 text-center relative z-10 max-w-2xl w-full border border-neon-blue/30 shadow-[0_0_50px_rgba(0,243,255,0.1)]"
                >
                    <motion.h1
                        animate={{ textShadow: ["0 0 10px #00f3ff", "0 0 20px #00f3ff", "0 0 10px #00f3ff"] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-5xl font-black mb-6 text-white tracking-tight font-display"
                    >
                        AWAITING CHALLENGER
                    </motion.h1>

                    <p className="text-gray-400 mb-8 text-lg">Transmit this encryption key to your opponent:</p>

                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="bg-black/50 px-8 py-6 rounded-xl text-6xl font-mono tracking-[0.2em] text-neon-blue border border-neon-blue/50 mb-8 shadow-[0_0_30px_rgba(0,243,255,0.15)] cursor-copy"
                        onClick={() => {
                            navigator.clipboard.writeText(battle?.joinCode);
                            toast.info('Code Copied!');
                        }}
                    >
                        {battle?.joinCode || 'LOADING'}
                    </motion.div>

                    <div className="text-sm text-gray-500 mb-6 uppercase tracking-widest">
                        {battle?.players?.length || 0} / {battle?.type === '1v1' ? 2 : battle?.type === '2v2' ? 4 : 8} Systems Online
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        {battle?.players?.map((p, idx) => (
                            <motion.div
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: idx * 0.1 }}
                                key={idx}
                                className="bg-gray-800/80 px-4 py-3 rounded border-l-4 border-neon-purple flex items-center justify-between"
                            >
                                <span className="font-bold text-gray-200">{p.user?.username || 'Loading...'}</span>
                                <span className="text-xs bg-neon-purple/20 text-neon-purple px-2 py-1 rounded">TEAM {p.team}</span>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>
        );
    }

    if (status === 'STARTING') {
        // ... (rest of starting logic)
        return (
            <div className="h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-black relative">
                <AnimatePresence>
                    <motion.div
                        key={countdown}
                        initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
                        animate={{ scale: [1.5, 1], opacity: 1, rotate: 0 }}
                        exit={{ scale: 5, opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-[15rem] font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-red-600 drop-shadow-[0_0_50px_rgba(255,200,0,0.5)] font-display"
                    >
                        {countdown}
                    </motion.div>
                </AnimatePresence>
                <p className="text-gray-500 tracking-[1em] mt-8 text-xl font-mono animate-pulse">PREPARE FOR BATTLE</p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-[calc(100vh-64px)] flex overflow-hidden bg-gray-950"
        >
            {/* Left: Problem View (30%) */}
            <div className="w-[30%] h-full border-r border-gray-800 bg-gray-900/50 backdrop-blur">
                <ProblemView problem={problem} />
            </div>

            {/* Middle: Code Editor (50%) */}
            <div className="w-[50%] h-full flex flex-col border-r border-gray-800 relative">
                <div className="flex-1">
                    <CodeEditor
                        code={code}
                        setCode={setCode}
                        language={language}
                        setLanguage={setLanguage}
                    />
                </div>
                <div className="h-16 bg-gray-900 border-t border-gray-800 flex items-center justify-between px-6 space-x-4 shadow-[0_-5px_20px_rgba(0,0,0,0.5)] z-10">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSurrender}
                        className="px-4 py-2 text-xs bg-red-900/20 hover:bg-red-900/40 text-red-500 rounded border border-red-900/50 font-mono tracking-widest transition"
                    >
                        SURRENDER
                    </motion.button>

                    <div className="flex items-center space-x-4">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleRun}
                            className="px-6 py-2 text-sm bg-gray-800 hover:bg-gray-700 text-gray-200 rounded border border-gray-600 font-mono transition"
                        >
                            RUN TEST
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(0, 243, 255, 0.4)" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleSubmit}
                            className="px-8 py-2 text-sm bg-gradient-to-r from-neon-blue to-blue-600 text-black font-bold rounded border-none tracking-wider transition"
                        >
                            SUBMIT SOLUTION
                        </motion.button>
                    </div>
                </div>
            </div>

            {/* Right: Tabs (Chat/Output) (20%) */}
            <div className="w-[20%] h-full flex flex-col bg-gray-900/80 border-l border-gray-800">
                <div className="flex border-b border-gray-800">
                    <button
                        onClick={() => setActiveTab('output')}
                        className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'output' ? 'bg-gray-800 text-neon-blue border-b-2 border-neon-blue' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        Terminal
                    </button>
                    <button
                        onClick={() => setActiveTab('chat')}
                        className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'chat' ? 'bg-gray-800 text-neon-green border-b-2 border-neon-green' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        Comms
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                    {activeTab === 'output' ? (
                        <div className="p-2 font-mono text-sm h-full rounded bg-black/40 border border-gray-800">
                            {!executionOutput && <div className="text-gray-600 italic text-center mt-10">System Ready.<br />Awaiting Execution...</div>}
                            {executionOutput && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <div className={`font-bold mb-2 ${executionOutput.success ? 'text-green-400' : 'text-red-400'}`}>
                                        {executionOutput.type === 'run' ? '> RUN RESULT:' : executionOutput.type === 'info' ? '> SYSTEM:' : '> SUBMISSION:'}
                                    </div>
                                    <pre className="whitespace-pre-wrap text-gray-300 break-words font-mono text-xs leading-relaxed">
                                        {executionOutput.output}
                                    </pre>
                                </motion.div>
                            )}
                        </div>
                    ) : (
                        <Chat messages={messages} sendMessage={handleSendMessage} />
                    )}
                </div>
            </div>

            {/* Winner Overlay */}
            {status === 'FINISHED' && (
                <div className="absolute inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-center"
                    >
                        <h1 className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-t from-yellow-600 to-yellow-300 mb-8 filter drop-shadow-[0_0_20px_rgba(255,200,0,0.5)] font-display">
                            GAME OVER
                        </h1>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            onClick={() => window.location.href = '/dashboard'}
                            className="bg-white text-black px-8 py-3 rounded-full font-bold text-xl hover:bg-gray-200 transition shadow-[0_0_20px_white]"
                        >
                            RETURN TO LOBBY
                        </motion.button>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
};

export default BattleRoom;
