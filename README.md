# CP WARS - Competitive Programming Battle Platform

A real-time competitive programming platform that enables developers to engage in live coding battles, team competitions, and skill development through competitive programming.

## 🚀 Features

- **Real-time Battles**: Live 1v1, 2v2, and 4v4 coding competitions
- **Team Collaboration**: Form teams and compete together
- **Multi-language Support**: JavaScript, Python, Java, C++, and more
- **Automated Testing**: Instant code execution and validation
- **Rating System**: ELO-based ranking system
- **Live Chat**: Real-time communication during battles
- **Performance Analytics**: Comprehensive statistics and progress tracking
- **Problem Database**: Curated collection of coding challenges

## 🛠️ Technology Stack

### Frontend
- **React 19** - Modern React with concurrent features
- **Vite** - Fast build tool and development server
- **TailwindCSS** - Utility-first CSS framework
- **Monaco Editor** - Professional code editor
- **Socket.io Client** - Real-time communication
- **Framer Motion** - Smooth animations

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Socket.io** - Real-time WebSocket communication
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn package manager

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/nishanthfx98/CP_WARS.git
   cd CP_WARS
   ```

2. **Install root dependencies**
   ```bash
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Install server dependencies**
   ```bash
   cd server
   npm install
   cd ..
   ```

5. **Set up environment variables**
   
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/cpwars
   JWT_SECRET=your_super_secret_key_change_this
   CLIENT_URL=http://localhost:5173
   ```

6. **Start MongoDB**
   Make sure MongoDB is running on your system.

7. **Seed the database (optional)**
   ```bash
   cd server
   node seed_admin.js
   node seed_problems_final.js
   ```

## 🚀 Running the Application

### Development Mode
Run both client and server concurrently:
```bash
npm run dev
```

This will start:
- Client on `http://localhost:5173`
- Server on `http://localhost:5000`

### Individual Services

**Start only the server:**
```bash
cd server
npm run dev
```

**Start only the client:**
```bash
cd client
npm run dev
```

## 🎮 Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Dashboard**: View available battles and create new ones
3. **Create Battle**: Set up a new battle with custom settings
4. **Join Battle**: Use join codes to participate in battles
5. **Compete**: Solve coding problems in real-time against opponents
6. **Track Progress**: View statistics and improve your rating

### Default Admin Credentials
- **Email**: admin@cp.wars
- **Password**: admin123

## 📁 Project Structure

```
CP_WARS/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Route components
│   │   ├── context/       # React context providers
│   │   └── services/      # API service layer
│   └── package.json
├── server/                # Node.js backend
│   ├── src/
│   │   ├── controllers/   # Request handlers
│   │   ├── models/        # MongoDB schemas
│   │   ├── routes/        # API endpoints
│   │   ├── services/      # Business logic
│   │   ├── socket/        # WebSocket handlers
│   │   └── middleware/    # Authentication middleware
│   └── package.json
└── package.json          # Root package with dev script
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Battles
- `GET /api/battles` - Get all battles
- `POST /api/battles` - Create new battle
- `GET /api/battles/:id` - Get battle details
- `POST /api/battles/join` - Join battle with code

### Users
- `GET /api/users/profile/:username` - Get user profile
- `GET /api/users/leaderboard` - Get leaderboard

## 🔄 WebSocket Events

### Battle Events
- `join_battle` - Join a battle room
- `leave_battle` - Leave a battle room
- `battle_update` - Real-time battle state updates
- `player_progress` - Player coding progress
- `battle_finished` - Battle completion

### Chat Events
- `send_message` - Send chat message
- `receive_message` - Receive chat message
- `typing` - Typing indicators

## 🧪 Testing

Run tests for the entire project:
```bash
npm test
```

Run client tests:
```bash
cd client
npm test
```

Run server tests:
```bash
cd server
npm test
```

## 🚀 Deployment

### Production Build
```bash
# Build client
cd client
npm run build

# Start server in production
cd ../server
npm start
```

### Environment Variables for Production
```env
NODE_ENV=production
PORT=5000
MONGO_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret
CLIENT_URL=your_production_client_url
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Nishanth** - *Initial work* - [nishanthfx98](https://github.com/nishanthfx98)

## 🙏 Acknowledgments

- Inspired by competitive programming platforms like LeetCode and Codeforces
- Built with modern web technologies for optimal performance
- Designed for the competitive programming community

## 📞 Support

If you have any questions or need help, please open an issue on GitHub or contact the maintainers.

---

**Happy Coding! 🚀**