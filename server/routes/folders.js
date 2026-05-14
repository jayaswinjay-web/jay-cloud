const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { get, run, all } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, (req, res) => {
  try {
    const { parent_id } = req.query;

    let query = 'SELECT * FROM folders WHERE user_id = ?';
    const params = [req.user.id];

    if (parent_id === 'null' || parent_id === undefined) {
      query += ' AND parent_id IS NULL';
    } else if (parent_id) {
      query += ' AND parent_id = ?';
      params.push(parent_id);
    }

    query += ' ORDER BY name ASC';

    const folders = all(query, ...params);

    res.json({ folders });
  } catch (error) {
    console.error('Get folders error:', error);
    res.status(500).json({ error: 'Failed to fetch folders' });
  }
});

router.get('/:id', authenticateToken, (req, res) => {
  try {
    const folder = get('SELECT * FROM folders WHERE id = ? AND user_id = ?',
      req.params.id, req.user.id);

    if (!folder) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    const files = all('SELECT * FROM files WHERE folder_id = ? AND user_id = ?',
      req.params.id, req.user.id);
    
    const subfolders = all('SELECT * FROM folders WHERE parent_id = ? AND user_id = ?',
      req.params.id, req.user.id);

    res.json({ folder, files, subfolders });
  } catch (error) {
    console.error('Get folder error:', error);
    res.status(500).json({ error: 'Failed to fetch folder' });
  }
});

router.post('/', authenticateToken, (req, res) => {
  try {
    const { name, parent_id } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Folder name is required' });
    }

    if (parent_id) {
      const parent = get('SELECT * FROM folders WHERE id = ? AND user_id = ?',
        parent_id, req.user.id);
      if (!parent) {
        return res.status(404).json({ error: 'Parent folder not found' });
      }
    }

    const folderId = uuidv4();
    run(`
      INSERT INTO folders (id, user_id, parent_id, name)
      VALUES (?, ?, ?, ?)
    `, folderId, req.user.id, parent_id || null, name.trim());

    const folder = get('SELECT * FROM folders WHERE id = ?', folderId);

    res.status(201).json({ folder, message: 'Folder created successfully' });
  } catch (error) {
    console.error('Create folder error:', error);
    res.status(500).json({ error: 'Failed to create folder' });
  }
});

router.put('/:id', authenticateToken, (req, res) => {
  try {
    const { name, parent_id } = req.body;

    const folder = get('SELECT * FROM folders WHERE id = ? AND user_id = ?',
      req.params.id, req.user.id);

    if (!folder) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name.trim());
    }

    if (parent_id !== undefined) {
      if (parent_id === req.params.id) {
        return res.status(400).json({ error: 'Cannot set folder as its own parent' });
      }
      if (parent_id) {
        const newParent = get('SELECT * FROM folders WHERE id = ? AND user_id = ?',
          parent_id, req.user.id);
        if (!newParent) {
          return res.status(404).json({ error: 'Parent folder not found' });
        }
      }
      updates.push('parent_id = ?');
      params.push(parent_id || null);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push("updated_at = datetime('now')");
    params.push(req.params.id);

    run(`UPDATE folders SET ${updates.join(', ')} WHERE id = ?`, ...params);

    const updatedFolder = get('SELECT * FROM folders WHERE id = ?', req.params.id);

    res.json({ folder: updatedFolder, message: 'Folder updated successfully' });
  } catch (error) {
    console.error('Update folder error:', error);
    res.status(500).json({ error: 'Failed to update folder' });
  }
});

router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');

    const folder = get('SELECT * FROM folders WHERE id = ? AND user_id = ?',
      req.params.id, req.user.id);

    if (!folder) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    function deleteFolderRecursive(folderId) {
      const files = all('SELECT * FROM files WHERE folder_id = ? AND user_id = ?',
        folderId, req.user.id);
      
      files.forEach(file => {
        const fullPath = path.join(__dirname, '../../uploads', file.path);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
        run('DELETE FROM files WHERE id = ?', file.id);
      });

      const subfolders = all('SELECT * FROM folders WHERE parent_id = ? AND user_id = ?',
        folderId, req.user.id);
      
      subfolders.forEach(subfolder => {
        deleteFolderRecursive(subfolder.id);
      });

      run('DELETE FROM folders WHERE id = ?', folderId);
    }

    deleteFolderRecursive(req.params.id);

    res.json({ message: 'Folder deleted successfully' });
  } catch (error) {
    console.error('Delete folder error:', error);
    res.status(500).json({ error: 'Failed to delete folder' });
  }
});

module.exports = router;
