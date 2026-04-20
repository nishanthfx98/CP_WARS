import { useState } from 'react';

const Chat = ({ messages, sendMessage }) => {
    const [input, setInput] = useState('');

    const handleSend = (e) => {
        e.preventDefault();
        if (input.trim()) {
            sendMessage(input);
            setInput('');
        }
    };

    return (
        <div className="h-full flex flex-col bg-gray-800 border-l border-gray-700">
            <div className="p-3 border-b border-gray-700 bg-gray-850">
                <h3 className="font-bold text-gray-300 text-sm uppercase">Battle Chat</h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {messages.map((msg, idx) => (
                    <div key={idx} className="text-sm">
                        <span className="font-bold text-indigo-400">{msg.user}: </span>
                        <span className="text-gray-300">{msg.text}</span>
                    </div>
                ))}
            </div>

            <form onSubmit={handleSend} className="p-2 border-t border-gray-700">
                <input
                    type="text"
                    className="w-full bg-gray-700 text-white rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="Type a message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
            </form>
        </div>
    );
};

export default Chat;
