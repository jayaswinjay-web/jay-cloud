const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { get, run, all } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', authenticateToken, (req, res) => {
  try {
    const { folder_id, search, sort = 'created_at', order = 'desc' } = req.query;

    let query = 'SELECT * FROM files WHERE user_id = ?';
    const params = [req.user.id];

    if (folder_id === 'null' || folder_id === undefined) {
      query += ' AND folder_id IS NULL';
    } else if (folder_id) {
      query += ' AND folder_id = ?';
      params.push(folder_id);
    }

    if (search) {
      query += ' AND (original_name LIKE ? OR filename LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const allowedSorts = ['original_name', 'size', 'created_at', 'mime_type'];
    const sortField = allowedSorts.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortField} ${sortOrder}`;

    const files = all(query, ...params);

    const totalSize = files.reduce((acc, file) => acc + file.size, 0);

    res.json({ files, totalSize, count: files.length });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ error: 'Failed to fetch files' });
  }
});

router.post('/upload', authenticateToken, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Maximum size is 500MB.' });
      }
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
      const { folder_id } = req.query;

      const user = get('SELECT storage_used, storage_limit FROM users WHERE id = ?', req.user.id);
      const newSize = user.storage_used + req.file.size;

      if (newSize > user.storage_limit) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'Storage limit exceeded. Please upgrade your plan.' });
      }

      const fileId = uuidv4();
      const relativePath = path.join(req.user.id, req.file.filename).replace(/\\/g, '/');

      run(`
        INSERT INTO files (id, user_id, folder_id, filename, original_name, mime_type, size, path)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, fileId, req.user.id, folder_id || null, req.file.filename, req.file.originalname, req.file.mimetype, req.file.size, relativePath);

      run('UPDATE users SET storage_used = ? WHERE id = ?', newSize, req.user.id);

      const file = get('SELECT * FROM files WHERE id = ?', fileId);

      res.status(201).json({ file, message: 'File uploaded successfully' });
    } catch (error) {
      console.error('Upload error:', error);
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ error: 'Failed to save file info' });
    }
  });
});

router.post('/upload/multiple', authenticateToken, (req, res, next) => {
  upload.array('files', 10)(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'One or more files too large. Maximum size is 500MB per file.' });
      }
      return res.status(400).json({ error: err.message });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    try {
      const { folder_id } = req.query;
      const uploadedFiles = [];
      let totalUploadedSize = 0;

      for (const file of req.files) {
        const user = get('SELECT storage_used, storage_limit FROM users WHERE id = ?', req.user.id);
        const newSize = user.storage_used + totalUploadedSize + file.size;

        if (newSize <= user.storage_limit) {
          const fileId = uuidv4();
          const relativePath = path.join(req.user.id, file.filename).replace(/\\/g, '/');

          run(`
            INSERT INTO files (id, user_id, folder_id, filename, original_name, mime_type, size, path)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `, fileId, req.user.id, folder_id || null, file.filename, file.originalname, file.mimetype, file.size, relativePath);

          const savedFile = get('SELECT * FROM files WHERE id = ?', fileId);
          uploadedFiles.push(savedFile);
          totalUploadedSize += file.size;
        } else {
          fs.unlinkSync(file.path);
        }
      }

      if (totalUploadedSize > 0) {
        const currentUser = get('SELECT storage_used FROM users WHERE id = ?', req.user.id);
        run('UPDATE users SET storage_used = ? WHERE id = ?',
          currentUser.storage_used + totalUploadedSize, req.user.id);
      }

      res.status(201).json({ 
        files: uploadedFiles, 
        uploaded: uploadedFiles.length,
        failed: req.files.length - uploadedFiles.length,
        message: `${uploadedFiles.length} files uploaded successfully`
      });
    } catch (error) {
      console.error('Multi-upload error:', error);
      res.status(500).json({ error: 'Failed to save files' });
    }
  });
});

router.get('/:id', authenticateToken, (req, res) => {
  try {
    const file = get('SELECT * FROM files WHERE id = ? AND user_id = ?',
      req.params.id, req.user.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.json({ file });
  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({ error: 'Failed to fetch file' });
  }
});

router.get('/:id/download', authenticateToken, (req, res) => {
  try {
    const file = get('SELECT * FROM files WHERE id = ? AND user_id = ?',
      req.params.id, req.user.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    const fullPath = path.join(__dirname, '../../uploads', file.path);
    
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    res.download(fullPath, file.original_name);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Failed to download file' });
  }
});

router.put('/:id', authenticateToken, (req, res) => {
  try {
    const { original_name, folder_id } = req.body;

    const file = get('SELECT * FROM files WHERE id = ? AND user_id = ?',
      req.params.id, req.user.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    const updates = [];
    const params = [];

    if (original_name) {
      updates.push('original_name = ?');
      params.push(original_name);
    }
    if (folder_id !== undefined) {
      updates.push('folder_id = ?');
      params.push(folder_id || null);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push("updated_at = datetime('now')");
    params.push(req.params.id);

    run(`UPDATE files SET ${updates.join(', ')} WHERE id = ?`, ...params);

    const updatedFile = get('SELECT * FROM files WHERE id = ?', req.params.id);

    res.json({ file: updatedFile, message: 'File updated successfully' });
  } catch (error) {
    console.error('Update file error:', error);
    res.status(500).json({ error: 'Failed to update file' });
  }
});

router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const file = get('SELECT * FROM files WHERE id = ? AND user_id = ?',
      req.params.id, req.user.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    const fullPath = path.join(__dirname, '../../uploads', file.path);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }

    run('DELETE FROM files WHERE id = ?', req.params.id);

    const currentUser = get('SELECT storage_used FROM users WHERE id = ?', req.user.id);
    run('UPDATE users SET storage_used = ? WHERE id = ?',
      Math.max(0, currentUser.storage_used - file.size), req.user.id);

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

router.post('/:id/share', authenticateToken, (req, res) => {
  try {
    const { expires_in = 24 } = req.body;

    const file = get('SELECT * FROM files WHERE id = ? AND user_id = ?',
      req.params.id, req.user.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    const shareToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + expires_in * 60 * 60 * 1000).toISOString();

    run(`
      UPDATE files SET shared = 1, share_token = ?, share_expires = ? WHERE id = ?
    `, shareToken, expiresAt, req.params.id);

    const shareUrl = `${process.env.CLIENT_URL || 'http://localhost:5000'}/share/${shareToken}`;

    res.json({ shareUrl, expiresAt });
  } catch (error) {
    console.error('Share file error:', error);
    res.status(500).json({ error: 'Failed to share file' });
  }
});

router.delete('/:id/share', authenticateToken, (req, res) => {
  try {
    run(`
      UPDATE files SET shared = 0, share_token = NULL, share_expires = NULL 
      WHERE id = ? AND user_id = ?
    `, req.params.id, req.user.id);

    res.json({ message: 'Share link removed' });
  } catch (error) {
    console.error('Unshare file error:', error);
    res.status(500).json({ error: 'Failed to unshare file' });
  }
});

router.get('/shared/:token', (req, res) => {
  try {
    const file = get(`
      SELECT * FROM files WHERE share_token = ? AND shared = 1
    `, req.params.token);

    if (!file) {
      return res.status(404).json({ error: 'File not found or link expired' });
    }

    if (new Date(file.share_expires) < new Date()) {
      return res.status(410).json({ error: 'Share link has expired' });
    }

    res.json({ file });
  } catch (error) {
    console.error('Get shared file error:', error);
    res.status(500).json({ error: 'Failed to fetch file' });
  }
});

router.get('/shared/:token/download', (req, res) => {
  try {
    const file = get(`
      SELECT * FROM files WHERE share_token = ? AND shared = 1
    `, req.params.token);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    if (new Date(file.share_expires) < new Date()) {
      return res.status(410).json({ error: 'Share link has expired' });
    }

    const fullPath = path.join(__dirname, '../../uploads', file.path);
    
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    res.download(fullPath, file.original_name);
  } catch (error) {
    console.error('Download shared file error:', error);
    res.status(500).json({ error: 'Failed to download file' });
  }
});

module.exports = router;
