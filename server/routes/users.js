const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { get, run, all } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.get('/', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const { status, tier, search, page = 1, limit = 20 } = req.query;
    
    let query = 'SELECT id, email, name, role, storage_limit, storage_used, tier, status, email_verified, created_at FROM users WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (tier) {
      query += ' AND tier = ?';
      params.push(tier);
    }
    if (search) {
      query += ' AND (email LIKE ? OR name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const countQuery = query.replace('SELECT id, email, name, role, storage_limit, storage_used, tier, status, email_verified, created_at', 'SELECT COUNT(*) as count');
    const total = get(countQuery, ...params).count;

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const users = all(query, ...params);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.get('/:id', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const user = get(`
      SELECT id, email, name, role, storage_limit, storage_used, tier, status, email_verified, created_at, updated_at 
      FROM users WHERE id = ?
    `, req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const files = all('SELECT * FROM files WHERE user_id = ?', req.params.id);
    const folders = all('SELECT * FROM folders WHERE user_id = ?', req.params.id);

    res.json({ ...user, files, folders });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

router.put('/:id', authenticateToken, requireRole('admin'), [
  body('name').optional().trim().isLength({ min: 2 }),
  body('role').optional().isIn(['user', 'admin']),
  body('tier').optional().isIn(['free', 'paid']),
  body('status').optional().isIn(['pending', 'active', 'suspended'])
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, role, tier, status } = req.body;

    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }
    if (role) {
      updates.push('role = ?');
      params.push(role);
    }
    if (tier) {
      updates.push('tier = ?');
      params.push(tier);
    }
    if (status) {
      updates.push('status = ?');
      params.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push("updated_at = datetime('now')");
    params.push(req.params.id);

    run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, ...params);

    const user = get('SELECT id, email, name, role, storage_limit, storage_used, tier, status, email_verified FROM users WHERE id = ?', req.params.id);

    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

router.put('/:id/storage', authenticateToken, requireRole('admin'), [
  body('storage_limit').isInt({ min: 0 })
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { storage_limit } = req.body;

    run("UPDATE users SET storage_limit = ?, updated_at = datetime('now') WHERE id = ?",
      storage_limit, req.params.id);

    res.json({ message: 'Storage limit updated successfully' });
  } catch (error) {
    console.error('Update storage error:', error);
    res.status(500).json({ error: 'Failed to update storage limit' });
  }
});

router.put('/:id/approve', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const { tier = 'free' } = req.body;

    console.log('Approve request:', { userId: req.params.id, tier, requestingUser: req.user?.id });

    const user = get('SELECT * FROM users WHERE id = ?', req.params.id);
    if (!user) {
      console.log('User not found:', req.params.id);
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('User found:', user.email, user.status, user.tier);

    const storageLimit = tier === 'paid' ? 100 * 1024 * 1024 * 1024 : parseInt(process.env.FREE_STORAGE_LIMIT) || 16106127360;

    run(`
      UPDATE users SET status = 'active', tier = ?, storage_limit = ?, updated_at = datetime('now') WHERE id = ?
    `, tier, storageLimit, req.params.id);

    res.json({ message: 'User approved successfully', tier, userId: req.params.id });
  } catch (error) {
    console.error('Approve user error:', error.message, error.stack);
    res.status(500).json({ error: 'Failed to approve user: ' + error.message });
  }
});

router.put('/:id/reject', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    run('UPDATE users SET status = ? WHERE id = ?', 'suspended', req.params.id);
    res.json({ message: 'User rejected' });
  } catch (error) {
    console.error('Reject user error:', error);
    res.status(500).json({ error: 'Failed to reject user' });
  }
});

router.put('/:id/downgrade', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const freeStorageLimit = parseInt(process.env.FREE_STORAGE_LIMIT) || 16106127360;
    
    run(`
      UPDATE users SET tier = 'free', storage_limit = ?, updated_at = datetime('now') WHERE id = ?
    `, freeStorageLimit, req.params.id);

    res.json({ message: 'User downgraded to free tier successfully' });
  } catch (error) {
    console.error('Downgrade user error:', error);
    res.status(500).json({ error: 'Failed to downgrade user' });
  }
});

router.delete('/:id', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');

    const user = get('SELECT id FROM users WHERE id = ?', req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (req.user.id === req.params.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const files = all('SELECT path FROM files WHERE user_id = ?', req.params.id);
    files.forEach(file => {
      const fullPath = path.join(__dirname, '../../', file.path);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    });

    const uploadPath = path.join(__dirname, '../../uploads', req.params.id);
    if (fs.existsSync(uploadPath)) {
      fs.rmSync(uploadPath, { recursive: true });
    }

    run('DELETE FROM files WHERE user_id = ?', req.params.id);
    run('DELETE FROM folders WHERE user_id = ?', req.params.id);
    run('DELETE FROM users WHERE id = ?', req.params.id);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;
