import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const [joinCode, setJoinCode] = useState('');
    const [creating, setCreating] = useState(false);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleCreateBattle = async (type) => {
        setCreating(true);
        try {
            const response = await api.post('/battles', { type });
            navigate(`/battle/${response.data._id}`);
        } catch (error) {
            const msg = error.response?.data?.message || 'Failed to create battle';
            toast.error(msg);
            console.error(error);
        } finally {
            setCreating(false);
        }
    };

    const handleJoinBattle = async (e) => {
        e.preventDefault();
        if (!joinCode) return;
        try {
            const response = await api.post('/battles/join', { joinCode });
            navigate(`/battle/${response.data._id}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to join battle');
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4"
        >
            <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-12">

                {/* Create Battle Section */}
                <motion.div variants={itemVariants} className="glass-panel p-10 border border-indigo-500/30 hover:border-indigo-400 transition duration-500">
                    <h2 className="text-4xl font-black text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 neon-text">
                        CREATE ARENA
                    </h2>
                    <p className="text-gray-400 text-center mb-8">Initialize a battleground and summon opponents.</p>

                    <div className="space-y-4">
                        {['1v1', '2v2', '4v4'].map((type) => (
                            <motion.button
                                key={type}
                                whileHover={{ scale: 1.02, backgroundColor: "rgba(79, 70, 229, 0.4)" }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleCreateBattle(type)}
                                disabled={creating}
                                className="w-full py-5 bg-gray-800/50 border border-indigo-500/50 rounded-lg font-bold text-xl text-indigo-100 hover:text-white transition group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition duration-300"></div>
                                <span className="relative z-10">{type.replace('v', ' vs ')}</span>
                            </motion.button>
                        ))}
                    </div>
                </motion.div>

                {/* Join Battle Section */}
                <motion.div variants={itemVariants} className="glass-panel p-10 border border-purple-500/30 hover:border-purple-400 transition duration-500 flex flex-col justify-center">
                    <h2 className="text-4xl font-black text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 neon-text">
                        JOIN BATTLE
                    </h2>
                    <p className="text-gray-400 text-center mb-8">Enter the secured frequency code.</p>

                    <form onSubmit={handleJoinBattle} className="space-y-6">
                        <motion.input
                            whileFocus={{ scale: 1.02, borderColor: "#a855f7" }}
                            type="text"
                            placeholder="CODE: XXXXXXXX"
                            className="w-full p-5 text-center rounded-lg bg-black/40 border border-gray-600 outline-none text-2xl tracking-[0.5em] font-mono text-pink-400 placeholder-gray-700 transition"
                            maxLength={8}
                            value={joinCode}
                            onChange={(e) => setJoinCode(e.target.value)}
                        />
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            type="submit"
                            className="w-full py-5 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg font-bold text-xl text-white shadow-lg shadow-green-900/50"
                        >
                            ENTER COMBAT
                        </motion.button>
                    </form>
                </motion.div>

            </div>
        </motion.div>
    );
};

export default Dashboard;
