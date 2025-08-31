const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Database file path
const dbPath = path.join(dataDir, 'dashboard.db');

let db = null;

// Initialize database
function initDatabase() {
  return new Promise((resolve, reject) => {
    try {
      db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error('❌ Database connection failed:', err);
          reject(err);
          return;
        }
        
        // Create tables if they don't exist
        const createTablesSQL = `
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS sites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            url TEXT NOT NULL,
            countries TEXT NOT NULL,
            carriers TEXT NOT NULL,
            messages INTEGER DEFAULT 0,
            is_active BOOLEAN DEFAULT 1,
            priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS panel_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            role TEXT NOT NULL CHECK (role IN ('Leader', 'Sub Leader', 'Lead Generator')),
            photo TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS monthly_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            member_id INTEGER NOT NULL,
            month TEXT NOT NULL,
            dates_worked INTEGER NOT NULL,
            working_hours INTEGER NOT NULL,
            payout DECIMAL(10,2) NOT NULL,
            total_paid DECIMAL(10,2) NOT NULL,
            pay_date DATE NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (member_id) REFERENCES panel_members (id) ON DELETE CASCADE
          );

          CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            type TEXT NOT NULL DEFAULT 'general' CHECK (type IN ('general', 'announcement', 'alert', 'info')),
            is_active BOOLEAN DEFAULT 1,
            priority INTEGER DEFAULT 1,
            created_by INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (created_by) REFERENCES users (id)
          );

          CREATE INDEX IF NOT EXISTS idx_member_id ON monthly_data (member_id);
          CREATE INDEX IF NOT EXISTS idx_month ON monthly_data (month);
          CREATE INDEX IF NOT EXISTS idx_username ON users (username);
        `;

        db.exec(createTablesSQL, (err) => {
          if (err) {
            console.error('❌ Table creation failed:', err);
            reject(err);
            return;
          }

          // Migration: Add new columns to sites table if they don't exist
          db.all("PRAGMA table_info(sites)", (err, columns) => {
            if (err) {
              console.error('❌ Table info check failed:', err);
              reject(err);
              return;
            }

            const columnNames = columns.map(col => col.name);
            const migrations = [];

            if (!columnNames.includes('is_active')) {
              migrations.push("ALTER TABLE sites ADD COLUMN is_active BOOLEAN DEFAULT 1");
            }
            if (!columnNames.includes('priority')) {
              migrations.push("ALTER TABLE sites ADD COLUMN priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low'))");
            }

            // Execute migrations
            if (migrations.length > 0) {
              let completed = 0;
              migrations.forEach(migration => {
                db.exec(migration, (err) => {
                  if (err) {
                    console.error('❌ Migration failed:', err);
                    reject(err);
                    return;
                  }
                  completed++;
                  if (completed === migrations.length) {
                    console.log('✅ Database migrations completed');
                    proceedWithUserCreation();
                  }
                });
              });
            } else {
              proceedWithUserCreation();
            }
          });

          function proceedWithUserCreation() {
            // Insert default admin user if not exists
            const bcrypt = require('bcryptjs');
            db.get('SELECT id FROM users WHERE username = ?', ['admin'], (err, row) => {
              if (err) {
                console.error('❌ Admin check failed:', err);
                reject(err);
                return;
              }
              
              if (!row) {
                const passwordHash = bcrypt.hashSync('admin123', 10);
                db.run(`
                  INSERT INTO users (username, password_hash, role)
                  VALUES (?, ?, ?)
                `, ['admin', passwordHash, 'admin'], (err) => {
                  if (err) {
                    console.error('❌ Admin user creation failed:', err);
                    reject(err);
                    return;
                  }
                  console.log('✅ Default admin user created (admin/admin123)');
                });
              }

              // Database initialized - no sample data needed
              console.log('✅ Database initialized successfully');
              resolve(db);
            });
          }
        });
      });
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      reject(error);
    }
  });
}

// Get database instance
function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

// Close database connection
function closeDatabase() {
  return new Promise((resolve) => {
    if (db) {
      db.close((err) => {
        if (err) {
          console.error('❌ Database close error:', err);
        } else {
          console.log('✅ Database connection closed');
        }
        db = null;
        resolve();
      });
    } else {
      resolve();
    }
  });
}

module.exports = {
  initDatabase,
  getDatabase,
  closeDatabase
};
