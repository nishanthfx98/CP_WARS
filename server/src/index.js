require('dotenv').config();
const express = require('express'); // Server entry point
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const connectDB = require('./db');

// Initialize App
const app = express();
const server = http.createServer(app);

// Connect to Database
connectDB();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/battles', require('./routes/battleRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/execute', require('./routes/executionRoutes'));

app.get('/', (req, res) => {
    res.send('CP WARS API is running');
});

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL,
        methods: ["GET", "POST"]
    }
});

const jwt = require('jsonwebtoken');
const User = require('./models/User');

// Socket authentication middleware
io.use(async (socket, next) => {
    try {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication error'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) {
            return next(new Error('User not found'));
        }

        socket.user = user;
        next();
    } catch (error) {
        next(new Error('Authentication error'));
    }
});

const battleHandler = require('./socket/battleHandler');

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    battleHandler(io, socket);

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
