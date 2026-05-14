const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

let db = null;
let SQL = null;
const dbPath = path.join(__dirname, '../../jaycloud.db');

async function initSql() {
  if (!SQL) {
    SQL = await initSqlJs();
  }
  return SQL;
}

function loadDatabase() {
  try {
    if (fs.existsSync(dbPath)) {
      const buffer = fs.readFileSync(dbPath);
      return new SQL.Database(buffer);
    }
  } catch (err) {
    console.log('Creating new database...');
  }
  return new SQL.Database();
}

function saveDatabase(database) {
  try {
    const data = database.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  } catch (err) {
    console.error('Failed to save database:', err);
  }
}

function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

function prepare(sql) {
  const stmt = db.prepare(sql);
  return {
    run: (...params) => {
      stmt.bind(params);
      stmt.step();
      const result = stmt.getAsObject();
      stmt.free();
      return result;
    },
    get: (...params) => {
      stmt.bind(params);
      if (stmt.step()) {
        const result = stmt.getAsObject();
        stmt.free();
        return result;
      }
      stmt.free();
      return undefined;
    },
    all: (...params) => {
      stmt.bind(params);
      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    }
  };
}

function run(sql, ...params) {
  db.run(sql, params);
  saveDatabase(db);
  return { changes: db.getRowsModified() };
}

function get(sql, ...params) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) {
    const result = stmt.getAsObject();
    stmt.free();
    return result;
  }
  stmt.free();
  return undefined;
}

function all(sql, ...params) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

async function initializeDatabase() {
  await initSql();
  db = loadDatabase();
  
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT,
      name TEXT NOT NULL,
      google_id TEXT UNIQUE,
      role TEXT DEFAULT 'user',
      storage_limit INTEGER DEFAULT 16106127360,
      storage_used INTEGER DEFAULT 0,
      tier TEXT DEFAULT 'free',
      status TEXT DEFAULT 'pending',
      email_verified INTEGER DEFAULT 0,
      verification_token TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      folder_id TEXT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mime_type TEXT,
      size INTEGER DEFAULT 0,
      path TEXT NOT NULL,
      is_encrypted INTEGER DEFAULT 0,
      shared INTEGER DEFAULT 0,
      share_token TEXT,
      share_expires TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE SET NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS folders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      parent_id TEXT,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (parent_id) REFERENCES folders(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`CREATE INDEX IF NOT EXISTS idx_files_user_id ON files(user_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_files_folder_id ON files(folder_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_folders_user_id ON folders(user_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_folders_parent_id ON folders(parent_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_password_resets_token ON password_resets(token)`);

  const adminExists = get('SELECT id FROM users WHERE role = ?', 'admin');
  if (!adminExists) {
    const adminId = uuidv4();
    const hashedPassword = bcrypt.hashSync('admin123', 12);
    db.run(`
      INSERT INTO users (id, email, password_hash, name, role, status, email_verified)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, adminId, 'admin@jaycloud.com', hashedPassword, 'Admin', 'admin', 'active', 1);
    console.log('✅ Default admin created: admin@jaycloud.com / admin123');
  }

  saveDatabase(db);
}

module.exports = { getDb, initializeDatabase, run, get, all, prepare };
