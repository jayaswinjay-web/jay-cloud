const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { get, run, all } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/email');

router.post('/register', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name } = req.body;

    const existingUser = get('SELECT id FROM users WHERE email = ?', email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const userId = uuidv4();
    const passwordHash = await bcrypt.hash(password, 12);
    const verificationToken = uuidv4();
    const freeStorageLimit = parseInt(process.env.FREE_STORAGE_LIMIT) || 16106127360;

    run(`
      INSERT INTO users (id, email, password_hash, name, verification_token, status, email_verified, tier, storage_limit, storage_used)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, userId, email, passwordHash, name, verificationToken, 'active', 0, 'free', freeStorageLimit, 0);

    await sendVerificationEmail(email, verificationToken);

    res.status(201).json({
      message: 'Registration successful! Your free account is ready. Please verify your email to enable all features.',
      requiresVerification: true,
      autoApproved: true,
      tier: 'free'
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/request-paid', authenticateToken, async (req, res) => {
  try {
    const user = get('SELECT * FROM users WHERE id = ?', req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.tier === 'paid') {
      return res.status(400).json({ error: 'You already have a paid account' });
    }

    run("UPDATE users SET tier = 'paid', updated_at = datetime('now') WHERE id = ?", req.user.id);

    const updatedUser = get('SELECT * FROM users WHERE id = ?', req.user.id);
    console.log('User requested paid tier:', { userId: req.user.id, tier: updatedUser.tier });

    res.json({
      message: 'Your paid tier request has been submitted. Our team will review it shortly. You can continue using the service.',
      tier: updatedUser.tier,
      storage_limit: updatedUser.storage_limit
    });
  } catch (error) {
    console.error('Request paid error:', error);
    res.status(500).json({ error: 'Failed to submit request' });
  }
});

router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').exists()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = get('SELECT * FROM users WHERE email = ?', email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.google_id && !user.password_hash) {
      return res.status(401).json({ error: 'Please use Google Sign-In for this account' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Account suspended. Contact support.' });
    }

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    const refreshTokenId = uuidv4();
    const refreshExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    run('INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      refreshTokenId, user.id, refreshToken, refreshExpires);

    let approvalMessage = null;
    if (user.tier === 'paid' && user.status === 'active') {
      approvalMessage = 'Congratulations! Your account has been upgraded to Premium tier. You now have access to 100GB of storage!';
    }

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        storage_limit: user.storage_limit,
        storage_used: user.storage_used,
        tier: user.tier
      },
      approvalMessage
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/google', async (req, res) => {
  try {
    const { googleId, email, name, avatar } = req.body;
    const freeStorageLimit = parseInt(process.env.FREE_STORAGE_LIMIT) || 16106127360;

    let user = get('SELECT * FROM users WHERE google_id = ? OR email = ?', googleId, email);

    if (!user) {
      const userId = uuidv4();
      run(`
        INSERT INTO users (id, email, name, google_id, status, email_verified, role, tier, storage_limit, storage_used)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, userId, email, name, googleId, 'active', 1, 'user', 'free', freeStorageLimit, 0);

      user = get('SELECT * FROM users WHERE id = ?', userId);
    }

    if (user.status === 'pending') {
      return res.status(403).json({ error: 'Account pending approval. Please wait for admin to approve your account.' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Account suspended. Contact support.' });
    }

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    const refreshTokenId = uuidv4();
    const refreshExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    run('INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      refreshTokenId, user.id, refreshToken, refreshExpires);

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        storage_limit: user.storage_limit,
        storage_used: user.storage_used,
        tier: user.tier
      }
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const storedToken = get('SELECT * FROM refresh_tokens WHERE token = ? AND user_id = ? AND used = 0',
      refreshToken, decoded.userId);

    if (!storedToken || new Date(storedToken.expires_at) < new Date()) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    const user = get('SELECT * FROM users WHERE id = ?', decoded.userId);
    if (!user || user.status !== 'active') {
      return res.status(401).json({ error: 'User not found or inactive' });
    }

    run('UPDATE refresh_tokens SET used = 1 WHERE token = ?', refreshToken);

    const newAccessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    const newRefreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    const refreshTokenId = uuidv4();
    const refreshExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    run('INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      refreshTokenId, user.id, newRefreshToken, refreshExpires);

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    const user = get('SELECT * FROM users WHERE email = ?', email);
    if (!user) {
      return res.json({ message: 'If an account exists, a password reset link has been sent.' });
    }

    const resetToken = uuidv4();
    const hashedToken = await bcrypt.hash(resetToken, 10);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    run('INSERT INTO password_resets (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      uuidv4(), user.id, hashedToken, expiresAt);

    await sendPasswordResetEmail(email, resetToken);

    res.json({ message: 'If an account exists, a password reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

router.post('/reset-password', [
  body('token').exists(),
  body('password').isLength({ min: 6 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { token, password } = req.body;

    const resets = all("SELECT * FROM password_resets WHERE used = 0 AND expires_at > datetime('now')");

    let validReset = null;
    for (const reset of resets) {
      if (await bcrypt.compare(token, reset.token)) {
        validReset = reset;
        break;
      }
    }

    if (!validReset) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    run("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?",
      passwordHash, validReset.user_id);

    run('UPDATE password_resets SET used = 1 WHERE id = ?', validReset.id);

    res.json({ message: 'Password reset successful. You can now login.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

router.get('/verify/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const user = get('SELECT * FROM users WHERE verification_token = ?', token);
    if (!user) {
      return res.status(400).json({ error: 'Invalid verification token' });
    }

    run('UPDATE users SET email_verified = 1, verification_token = NULL WHERE id = ?', user.id);

    res.json({ message: 'Email verified successfully!' });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

router.get('/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

router.post('/logout', authenticateToken, (req, res) => {
  try {
    run('UPDATE refresh_tokens SET used = 1 WHERE user_id = ?', req.user.id);
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
});

module.exports = router;
