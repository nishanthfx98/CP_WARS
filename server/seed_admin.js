require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/cpwars');
        console.log('MongoDB Connected');

        const email = 'admin@cp.wars';
        const password = 'admin123';
        const username = 'admin';

        // Check if exists
        let user = await User.findOne({ email });

        if (user) {
            console.log('Admin user already exists. Updating password...');
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
            user.username = username; // Ensure username is also set
            await user.save();
            console.log('Admin user updated.');
        } else {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            user = await User.create({
                username,
                email,
                password: hashedPassword,
                rating: 2000, // Give admin high rating
                stats: { wins: 999, battlesPlayed: 1000 }
            });
            console.log('Admin user created.');
        }

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedAdmin();
