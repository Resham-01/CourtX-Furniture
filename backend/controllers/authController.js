// controllers/authController.js
// Purpose: Handle User Authentication (Login/Register)

const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

//  Auth user & get token
const authUser = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            token: generateToken(user._id),
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
};

// Register a new user

const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400).json({ message: 'User already exists' });
        return;
    }

    const user = await User.create({
        name,
        email,
        password,
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            token: generateToken(user._id),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

// Get user profile

const getUserProfile = async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

// Update user profile
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if email is being changed and if it already exists
        if (req.body.email && req.body.email !== user.email) {
            const emailExists = await User.findOne({ email: req.body.email });
            if (emailExists) {
                return res.status(400).json({ message: 'Email already exists' });
            }
        }

        // Update name and email (required fields)
        if (req.body.name !== undefined) {
            const trimmedName = req.body.name.trim();
            if (!trimmedName) {
                return res.status(400).json({ message: 'Name is required' });
            }
            user.name = trimmedName;
        }
        if (req.body.email !== undefined) {
            const trimmedEmail = req.body.email.trim().toLowerCase();
            if (!trimmedEmail) {
                return res.status(400).json({ message: 'Email is required' });
            }
            user.email = trimmedEmail;
        }
        
        // Only update password if provided
        if (req.body.password && req.body.password.trim()) {
            if (req.body.password.length < 6) {
                return res.status(400).json({ message: 'Password must be at least 6 characters' });
            }
            // Set password - Mongoose will automatically hash it via pre-save hook
            user.password = req.body.password;
        }

        // Save user (password will be hashed by pre-save hook if modified)
        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            isAdmin: updatedUser.isAdmin,
            token: generateToken(updatedUser._id),
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ 
            message: error.message || 'Error updating profile' 
        });
    }
};

module.exports = { authUser, registerUser, getUserProfile, updateUserProfile };
