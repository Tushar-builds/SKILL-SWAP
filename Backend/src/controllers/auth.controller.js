const userModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

async function registerController(req, res) {
    try {
        const { username, email, password, skillsTeach, skillsLearn } = req.body;
        const isExists = await userModel.findOne({ email });
        
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email, and password are required' });
        }
        if (isExists) {
            return res.status(400).json({ message: 'Email already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Process skills: filter out empty strings
        const processedSkillsTeach = Array.isArray(skillsTeach) 
            ? skillsTeach.map(s => typeof s === 'string' ? s.trim() : s).filter(Boolean)
            : [];
        const processedSkillsLearn = Array.isArray(skillsLearn)
            ? skillsLearn.map(s => typeof s === 'string' ? s.trim() : s).filter(Boolean)
            : [];
        
        const user = await userModel.create({ 
            username, 
            email, 
            password: hashedPassword,
            skillsTeach: processedSkillsTeach,
            skillsLearn: processedSkillsLearn
        });
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.cookie('token', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'none',
            maxAge: 60 * 60 * 1000
        });
        res.status(201).json({ message: 'User registered successfully', user, token });
    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function loginController(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await userModel.findOne({ email }).select('+password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid password' });
        }
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "none",
        maxAge: 60 * 60 * 1000
        });
        res.status(200).json({ message: 'Login successful', user, token });
    } catch (error) {
        console.error('Error logging in user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function logoutController(req, res) {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: false,
            sameSite: 'none'
        });
        res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
        console.error('Error logging out:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

module.exports = { registerController, loginController, logoutController };