import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { JWT_SECRET, ROLES } from '../config.js';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Register a new user
router.post('/register', (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Name, email, and password are required fields.'
    });
  }

  // Check if email already exists
  const existingUser = db.users.getByEmail(email);
  if (existingUser) {
    return res.status(409).json({
      error: 'Conflict Error',
      message: 'A user account with this email already exists.'
    });
  }

  // Validate role
  let userRole = ROLES.VIEWER; // Default
  if (role && Object.values(ROLES).includes(role)) {
    userRole = role;
  }

  try {
    const newUser = db.users.create({
      name,
      email,
      password,
      role: userRole
    });

    // Generate token for auto-login
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully!',
      token,
      user: newUser
    });
  } catch (error) {
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to register user. Please try again.'
    });
  }
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Email and password are required.'
    });
  }

  const user = db.users.getByEmail(email);
  if (!user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid email or password.'
    });
  }

  // Verify password
  const isMatch = bcrypt.compareSync(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid email or password.'
    });
  }

  // Generate JWT token
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  const { passwordHash, ...safeUser } = user;

  res.json({
    message: 'Login successful!',
    token,
    user: safeUser
  });
});

// Get current user profile
router.get('/profile', authenticateToken, (req, res) => {
  res.json({
    user: req.user
  });
});

export default router;
