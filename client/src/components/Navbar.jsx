import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <motion.nav
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="glass-panel border-b-0 rounded-none sticky top-0 z-50 px-6 py-4"
        >
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-3xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple hover:brightness-125 transition-all"><span className="text-white">CP WARS</span>
                </Link>
                <div className="flex items-center space-x-8">
                    <NavLink to="/" label="Lobby" />
                    <NavLink to="/leaderboard" label="Leaderboard" />

                    {user ? (
                        <div className="flex items-center space-x-6">
                            <Link to={`/profile/${user.username}`}>
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    className="flex flex-col items-end cursor-pointer group"
                                >
                                    <span className="text-neon-blue font-bold group-hover:text-white transition">
                                        {user.username}
                                    </span>
                                    <span className="text-xs text-gray-500 font-mono border border-gray-700 px-1 rounded group-hover:border-neon-purple transition">
                                        RATING: {user.rating}
                                    </span>
                                </motion.div>
                            </Link>
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleLogout}
                                className="bg-red-500/20 hover:bg-red-500/40 text-red-400 hover:text-white px-4 py-2 rounded border border-red-500/50 transition"
                            >
                                LOGOUT
                            </motion.button>
                        </div>
                    ) : (
                        <div className="flex items-center space-x-4">
                            <Link to="/login">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded font-bold border border-gray-600 transition"
                                >
                                    LOGIN
                                </motion.button>
                            </Link>
                            <Link to="/signup">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-neon-purple hover:bg-fuchsia-600 text-white px-6 py-2 rounded font-bold shadow-[0_0_15px_rgba(188,19,254,0.5)] transition"
                                >
                                    SIGNUP
                                </motion.button>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </motion.nav>
    );
};

const NavLink = ({ to, label }) => (
    <Link to={to} className="relative group text-gray-400 hover:text-white font-bold uppercase tracking-wider text-sm transition-colors">
        {label}
        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-neon-blue transition-all group-hover:w-full"></span>
    </Link>
);

export default Navbar;
