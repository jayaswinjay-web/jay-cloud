const express = require('express');
const router = express.Router();
const { get, all } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.get('/stats', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const totalUsers = get('SELECT COUNT(*) as count FROM users WHERE role != ?', 'admin').count;
    const activeUsers = get('SELECT COUNT(*) as count FROM users WHERE status = ? AND role != ?', 'active', 'admin').count;
    const pendingUsers = get('SELECT COUNT(*) as count FROM users WHERE status = ?', 'pending').count;
    const paidUsers = get('SELECT COUNT(*) as count FROM users WHERE tier = ? AND role != ?', 'paid', 'admin').count;

    const storageResult = get('SELECT SUM(storage_used) as total, SUM(storage_limit) as total_limit FROM users WHERE role != ?', 'admin');
    const totalStorageUsed = storageResult.total || 0;
    const totalStorageLimit = storageResult.total_limit || 0;

    const totalFiles = get('SELECT COUNT(*) as count FROM files f JOIN users u ON f.user_id = u.id WHERE u.role != ?', 'admin').count;

    const recentUsers = all(`
      SELECT id, email, name, status, tier, storage_used, storage_limit, created_at 
      FROM users 
      WHERE role != ?
      ORDER BY created_at DESC 
      LIMIT 5
    `, 'admin');

    const storageByTier = all(`
      SELECT tier, COUNT(*) as count, SUM(storage_used) as used, SUM(storage_limit) as limit_storage
      FROM users 
      WHERE role != ?
      GROUP BY tier
    `, 'admin');

    const storageByUser = all(`
      SELECT u.id, u.email, u.name, u.tier, u.storage_used, u.storage_limit
      FROM users u
      WHERE u.role != ? AND u.storage_used > 0
      ORDER BY u.storage_used DESC
      LIMIT 10
    `, 'admin');

    res.json({
      stats: {
        users: {
          total: totalUsers,
          active: activeUsers,
          pending: pendingUsers,
          paid: paidUsers
        },
        storage: {
          used: totalStorageUsed,
          limit: totalStorageLimit,
          percentage: totalStorageLimit > 0 ? ((totalStorageUsed / totalStorageLimit) * 100).toFixed(2) : 0
        },
        files: {
          total: totalFiles
        }
      },
      recentUsers,
      storageByTier,
      storageByUser
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

router.get('/files', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const { page = 1, limit = 50, user_id, search } = req.query;

    let query = `
      SELECT f.*, u.name as user_name, u.email as user_email 
      FROM files f 
      JOIN users u ON f.user_id = u.id 
      WHERE 1=1
    `;
    const params = [];

    if (user_id) {
      query += ' AND f.user_id = ?';
      params.push(user_id);
    }
    if (search) {
      query += ' AND (f.original_name LIKE ? OR u.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const countQuery = query.replace(/SELECT f\.\*, u\.name as user_name, u\.email as user_email/, 'SELECT COUNT(*) as count');
    const total = get(countQuery, ...params).count;

    query += ' ORDER BY f.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const files = all(query, ...params);

    res.json({
      files,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get admin files error:', error);
    res.status(500).json({ error: 'Failed to fetch files' });
  }
});

router.get('/activity', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const { days = 7 } = req.query;

    const recentUploads = all(`
      SELECT f.*, u.name as user_name, u.email as user_email
      FROM files f
      JOIN users u ON f.user_id = u.id
      ORDER BY f.created_at DESC
      LIMIT 20
    `);

    const recentRegistrations = all(`
      SELECT id, email, name, status, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 10
    `);

    res.json({ recentUploads, recentRegistrations });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

module.exports = router;
