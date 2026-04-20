import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';

const Profile = () => {
    const { username } = useParams();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user: currentUser } = useContext(AuthContext);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get(`/users/${username}`);
                setProfile(res.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [username]);

    if (loading) return <div className="text-center mt-20 text-white animate-pulse">Initializing User Data Link...</div>;
    if (!profile) return <div className="text-center mt-20 text-red-500 font-bold border border-red-500 p-4 inline-block">USER NOT FOUND IN SYSTEM</div>;

    const { user, recentBattles } = profile;

    return (
        <div className="min-h-[calc(100vh-64px)] p-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto space-y-8"
            >
                {/* Header */}
                <div className="glass-panel p-10 border-l-4 border-neon-blue shadow-[0_0_20px_rgba(0,243,255,0.1)] flex items-center justify-between">
                    <div>
                        <h1 className="text-5xl font-black text-white mb-2 tracking-tighter font-display">{user.username}</h1>
                        <p className="text-neon-blue font-mono">{user.email}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-6xl font-mono text-yellow-400 font-bold drop-shadow-md">{user.rating}</div>
                        <div className="text-sm text-gray-500 uppercase tracking-[0.3em]">Combat Rating</div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard label="Victories" value={user.stats?.wins} color="border-green-500" valueColor="text-green-400" />
                    <StatCard label="Deployments" value={user.stats?.battlesPlayed} color="border-blue-500" valueColor="text-blue-400" />
                    <StatCard label="Rank Class" value={user.rating > 1500 ? 'ELITE' : 'WARRIOR'} color="border-purple-500" valueColor="text-purple-400" />
                </div>

                {/* Match History */}
                <div className="glass-panel overflow-hidden">
                    <div className="px-8 py-5 bg-black/40 border-b border-gray-800">
                        <h3 className="text-xl font-bold text-gray-200 uppercase tracking-wider">Battle Log</h3>
                    </div>
                    <ul>
                        {recentBattles.map((battle, idx) => {
                            const myState = battle.players.find(p => p.user === user._id);
                            const isWinner = battle.winnerTeam && myState && battle.winnerTeam === myState.team;
                            const resultColor = isWinner ? 'text-green-400' : 'text-red-500';
                            const resultText = isWinner ? 'VICTORY' : 'DEFEAT';

                            // Handle waiting/active stats normally
                            const displayStatus = battle.status === 'FINISHED' ? resultText : battle.status;
                            const statusColor = battle.status === 'FINISHED' ? resultColor : 'text-yellow-400';

                            return (
                                <motion.li
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    key={battle._id}
                                    className="px-8 py-5 border-b border-gray-800 flex items-center justify-between hover:bg-white/5 transition"
                                >
                                    <div>
                                        <div className="text-white font-bold text-lg">{battle.problem?.title || 'Unknown Problem'}</div>
                                        <div className="text-xs text-gray-500 font-mono mt-1">{new Date(battle.createdAt).toLocaleDateString()} • {battle.type} PROTOCOL</div>
                                    </div>
                                    <div className={`font-black tracking-widest ${statusColor}`}>
                                        {displayStatus}
                                    </div>
                                </motion.li>
                            );
                        })}
                        {recentBattles.length === 0 && (
                            <li className="px-6 py-12 text-center text-gray-500 italic">No combat records found.</li>
                        )}
                    </ul>
                </div>
            </motion.div>
        </div>
    );
};

const StatCard = ({ label, value, color, valueColor }) => (
    <motion.div
        whileHover={{ scale: 1.05 }}
        className={`glass-panel p-8 text-center border-t-4 ${color}`}
    >
        <h3 className="text-gray-400 text-xs uppercase tracking-[0.2em] mb-2">{label}</h3>
        <p className={`text-4xl font-black ${valueColor}`}>{value}</p>
    </motion.div>
);

export default Profile;
