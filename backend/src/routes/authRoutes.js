// import express from 'express';
// import { protect} from '../middleware/authMiddleware.js';
// import {  authorize } from '../middleware/roleMiddleware.js';
// import { registerUser, loginUser, refreshToken, forgotPassword, resetPassword, logoutUser, getProfile } from "../controllers/authController.js";

// const router = express.Router();

// router.post('/register', registerUser);
// router.post('/login', loginUser);
// router.post('/refresh', refreshToken);
// router.post('/forgot-password', forgotPassword);
// router.post('/reset-password', resetPassword);
// router.get('/profile', protect, getProfile);
// router.post('/logout', protect, logoutUser);

// export default router;




import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js'; // adjust import to your User model

const router = express.Router();

// --- Login ---
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 2. Compare password with stored hash
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 3. Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 4. Return token and user (mapping fields for frontend)
    res.json({
      accessToken: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        // frontend expects fullName – map name to fullName
        fullName: user.name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- Get current user (for auth initialization) ---
router.get('/me', async (req, res) => {
  try {
    // You need to verify token and extract user id
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'Unauthorized' });

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(decoded.id, {
      attributes: ['id', 'name', 'email', 'role', 'status']
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      fullName: user.name
    });
  } catch (error) {
    console.error('Auth check error:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
});

// --- Logout (optional, just returns OK) ---
router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

// --- Forgot password (optional) ---
router.post('/forgot-password', async (req, res) => {
  // implement or leave placeholder
  res.status(200).json({ message: 'Reset link sent' });
});

// --- Reset password (optional) ---
router.post('/reset-password', async (req, res) => {
  // implement
  res.status(200).json({ message: 'Password reset' });
});

// --- Change password (authenticated) ---
router.post('/change-password', async (req, res) => {
  // implement
  res.status(200).json({ message: 'Password changed' });
});

export default router;