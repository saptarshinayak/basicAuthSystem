const userModel = require('../models/user.models');
const blacklistTokenModel = require('../models/blacklistToken.models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

module.exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const findOne = await userModel.findOne({ email });
        if (findOne) {
            return res.status(400).json({ message: 'User already exists with the same email' });
        }
        const hash = await bcrypt.hash(password, 10);
        const newUser = new userModel({ name, email, password: hash });
        await newUser.save();
        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '24h' });
        res.cookie('token', token);
        return res.status(201).json({ token, user: newUser, message: 'User registered successfully!!!' });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

module.exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid password' });
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });
        res.cookie('token', token);
        return res.status(200).json({ token, user, message: 'Login successful' });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

module.exports.getProfile = async (req, res) => {
    return res.status(200).json({ user: req.user });
}

module.exports.logout = async (req, res) => {
    try {
        const token = req.cookies?.token || req.headers?.authorization?.split(' ')[1];
        if (!token) {
            return res.status(400).json({ message: 'No token provided' });
        }
        await blacklistTokenModel.create({ token });
        res.clearCookie('token');
        return res.status(200).json({ message: 'Logged out successfully' });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}
