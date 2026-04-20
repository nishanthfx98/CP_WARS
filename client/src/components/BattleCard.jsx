import { Link } from 'react-router-dom';

const BattleCard = ({ battle }) => {
    return (
        <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-750 transition border border-gray-700 hover:border-indigo-500">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-bold mb-2 ${battle.type === '1v1' ? 'bg-blue-900 text-blue-300' : 'bg-purple-900 text-purple-300'}`}>
                        {battle.type}
                    </span>
                    <h3 className="text-xl font-bold text-white">{battle.problem?.title || 'Random Problem'}</h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${battle.status === 'WAITING' ? 'bg-green-900 text-green-300' : 'bg-yellow-900 text-yellow-300'}`}>
                    {battle.status}
                </span>
            </div>

            <div className="flex items-center justify-between text-gray-400 text-sm mb-6">
                <span>Players: {battle.players?.length || 1} / {battle.type === '1v1' ? 2 : 4}</span>
                <span>Difficulty: {battle.problem?.difficulty || 'Medium'}</span>
            </div>

            <Link
                to={`/battle/${battle._id}`}
                className="block w-full text-center bg-gray-700 hover:bg-indigo-600 text-white py-2 rounded transition"
            >
                {battle.status === 'WAITING' ? 'Join Battle' : 'Spectate'}
            </Link>
        </div>
    );
};

export default BattleCard;
