const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const passport = require('passport');
const db = require('../db');
const { isAuthenticated } = require('../middleware/auth');
const Joi = require('joi');

// Registration Validation Schema
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

// POST /auth/register
router.post('/register', async (req, res) => {
  const { error, value } = registerSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  const { name, email, password } = value;
  const lowercaseEmail = email.toLowerCase().trim();

  try {
    // Check if user already exists
    const checkUser = await db.query('SELECT id FROM users WHERE email = $1', [lowercaseEmail]);
    if (checkUser.rows.length > 0) {
      return res.status(409).json({ message: 'A user with this email address already exists.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    const newUser = await db.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, lowercaseEmail, hashedPassword]
    );

    return res.status(201).json({
      message: 'Registration successful! Please log in.',
      user: newUser.rows[0]
    });
  } catch (err) {
    return res.status(500).json({ message: 'Registration failed due to a database error.', error: err.message });
  }
});

// POST /auth/login
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      return res.status(500).json({ message: 'An internal error occurred during login.' });
    }
    if (!user) {
      return res.status(401).json({ message: info?.message || 'Login failed. Invalid credentials.' });
    }
    req.logIn(user, (err) => {
      if (err) {
        return res.status(500).json({ message: 'Session initialization failed.' });
      }
      return res.status(200).json({
        message: 'Logged in successfully!',
        user: { id: user.id, name: user.name, email: user.email }
      });
    });
  })(req, res, next);
});

// POST /auth/logout
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ message: 'Logout failed.' });
    }
    req.session.destroy((err) => {
      res.clearCookie('connect.sid');
      return res.status(200).json({ message: 'Logged out successfully.' });
    });
  });
});

// GET /auth/me
router.get('/me', (req, res) => {
  if (req.isAuthenticated() && req.user) {
    return res.status(200).json({
      user: { id: req.user.id, name: req.user.name, email: req.user.email }
    });
  }
  return res.status(200).json({ user: null });
});

// PUT /auth/profile (Update Name)
router.put('/profile', isAuthenticated, async (req, res) => {
  const { name } = req.body;
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: 'Please provide a valid name (min 2 characters).' });
  }

  try {
    await db.query('UPDATE users SET name = $1 WHERE id = $2', [name.trim(), req.user.id]);
    
    // Update passport session data
    req.user.name = name.trim();
    
    return res.status(200).json({
      message: 'Profile updated successfully!',
      user: { id: req.user.id, name: req.user.name, email: req.user.email }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update profile.', error: err.message });
  }
});

// PUT /auth/change-password
router.put('/change-password', isAuthenticated, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters.' });
  }

  try {
    // Fetch current user details
    const result = await db.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, result.rows[0].password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password.' });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = $1 WHERE id = $2', [hashedNewPassword, req.user.id]);

    return res.status(200).json({ message: 'Password updated successfully!' });
  } catch (err) {
    return res.status(500).json({ message: 'Password update failed.', error: err.message });
  }
});

module.exports = router;
