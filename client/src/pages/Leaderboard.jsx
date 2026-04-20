import { useState, useEffect } from 'react';
import api from '../services/api';
import { motion } from 'framer-motion';

const Leaderboard = () => {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await api.get('/users/leaderboard');
                setUsers(res.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchLeaderboard();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 }
        }
    };

    const rowVariants = {
        hidden: { x: -20, opacity: 0 },
        visible: { x: 0, opacity: 1 }
    };

    return (
        <div className="min-h-[calc(100vh-64px)] p-8 flex justify-center">
            <div className="max-w-4xl w-full">
                <motion.h1
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-5xl font-black text-center mb-12 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 drop-shadow-[0_0_10px_rgba(255,200,0,0.5)] font-display"
                >
                    GLOBAL RANKINGS
                </motion.h1>

                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="glass-panel overflow-hidden border-yellow-500/20"
                >
                    <table className="w-full text-left">
                        <thead className="bg-black/40 text-gray-400 uppercase font-mono text-sm tracking-wider">
                            <tr>
                                <th className="px-6 py-5">Rank</th>
                                <th className="px-6 py-5">Warrior</th>
                                <th className="px-6 py-5 text-right">Rating</th>
                                <th className="px-6 py-5 text-center">W / L</th>
                                <th className="px-6 py-5 text-right">Battles</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {users.map((user, index) => (
                                <motion.tr
                                    variants={rowVariants}
                                    key={user._id}
                                    whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                                    className="transition-colors"
                                >
                                    <td className="px-6 py-4 font-black text-xl italic text-gray-500">
                                        {index === 0 && <span className="text-yellow-400 text-2xl">👑</span>}
                                        {index === 1 && <span className="text-gray-300 text-2xl">🥈</span>}
                                        {index === 2 && <span className="text-orange-400 text-2xl">🥉</span>}
                                        <span className="ml-2">#{index + 1}</span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-white text-lg">
                                        <a href={`/profile/${user.username}`} className="hover:text-neon-blue transition underline-offset-4 hover:underline">{user.username}</a>
                                    </td>
                                    <td className="px-6 py-4 text-right font-mono text-yellow-400 font-bold text-xl">{user.rating}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="text-green-400 font-bold">{user.stats?.wins || 0}</span>
                                        <span className="text-gray-600 mx-2">/</span>
                                        <span className="text-red-400 font-bold">{(user.stats?.battlesPlayed || 0) - (user.stats?.wins || 0)}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right text-gray-300 font-mono">{user.stats?.battlesPlayed || 0}</td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </motion.div>
            </div>
        </div>
    );
};

export default Leaderboard;
