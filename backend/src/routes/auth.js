const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { getDatabase } = require('../database/database');

const router = express.Router();

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';

// Login route
router.post('/login', 
  [
    body('username').trim().isLength({ min: 1 }).withMessage('Username is required'),
    body('password').isLength({ min: 1 }).withMessage('Password is required')
  ],
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors.array()
        });
      }
      
      const { username, password } = req.body;
      const db = getDatabase();
      
      // Find user by username
      db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
        if (err) {
          console.error('Database error during login:', err);
          return res.status(500).json({
            success: false,
            error: 'Login failed'
          });
        }
        
        if (!user) {
          return res.status(401).json({
            success: false,
            error: 'Invalid credentials'
          });
        }
        
        try {
          // Check password
          const isValidPassword = await bcrypt.compare(password, user.password_hash);
          
          if (!isValidPassword) {
            return res.status(401).json({
              success: false,
              error: 'Invalid credentials'
            });
          }
          
          // Generate JWT token
          const token = jwt.sign(
            { 
              userId: user.id, 
              username: user.username, 
              role: user.role 
            },
            JWT_SECRET,
            { expiresIn: '24h' }
          );
          
          // Remove password from response
          const { password_hash, ...userWithoutPassword } = user;
          
          res.json({
            success: true,
            message: 'Login successful',
            data: {
              user: userWithoutPassword,
              token
            }
          });
        } catch (bcryptError) {
          console.error('Password comparison error:', bcryptError);
          res.status(500).json({
            success: false,
            error: 'Login failed'
          });
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        error: 'Login failed'
      });
    }
  }
);

// Register route (requires admin permissions in production)
router.post('/register', 
  [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['admin', 'user']).withMessage('Invalid role')
  ],
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors.array()
        });
      }
      
      const { username, password, role = 'user' } = req.body;
      const db = getDatabase();
      
      // Check if user exists
      db.get('SELECT id FROM users WHERE username = ?', [username], async (err, existingUser) => {
        if (err) {
          console.error('Database error during registration:', err);
          return res.status(500).json({
            success: false,
            error: 'Registration failed'
          });
        }
        
        if (existingUser) {
          return res.status(409).json({
            success: false,
            error: 'Username already exists'
          });
        }
        
        try {
          // Hash password
          const passwordHash = await bcrypt.hash(password, 10);
          
          // Create user
          db.run(`
            INSERT INTO users (username, password_hash, role)
            VALUES (?, ?, ?)
          `, [username, passwordHash, role], function(err) {
            if (err) {
              console.error('Error creating user:', err);
              return res.status(500).json({
                success: false,
                error: 'Registration failed'
              });
            }
            
            db.get('SELECT * FROM users WHERE id = ?', [this.lastID], (err, newUser) => {
              if (err) {
                console.error('Error fetching created user:', err);
                return res.status(500).json({
                  success: false,
                  error: 'User created but failed to fetch details'
                });
              }
              
              // Remove password from response
              const { password_hash, ...userWithoutPassword } = newUser;
              
              res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: {
                  user: userWithoutPassword
                }
              });
            });
          });
        } catch (hashError) {
          console.error('Password hashing error:', hashError);
          res.status(500).json({
            success: false,
            error: 'Registration failed'
          });
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        error: 'Registration failed'
      });
    }
  }
);

// Get user profile (requires authentication)
router.get('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }
    
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDatabase();
    
    db.get('SELECT * FROM users WHERE id = ?', [decoded.userId], (err, user) => {
      if (err) {
        console.error('Database error during profile fetch:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch profile'
        });
      }
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }
      
      // Remove password from response
      const { password_hash, ...userWithoutPassword } = user;
      
      res.json({
        success: true,
        data: {
          user: userWithoutPassword
        }
      });
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }
    
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile'
    });
  }
});

// Change password (requires authentication)
router.put('/change-password',
  [
    body('currentPassword').isLength({ min: 1 }).withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
  ],
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors.array()
        });
      }
      
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({
          success: false,
          error: 'No token provided'
        });
      }
      
      const decoded = jwt.verify(token, JWT_SECRET);
      const { currentPassword, newPassword } = req.body;
      const db = getDatabase();
      
      db.get('SELECT * FROM users WHERE id = ?', [decoded.userId], async (err, user) => {
        if (err) {
          console.error('Database error during password change:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to change password'
          });
        }
        
        if (!user) {
          return res.status(404).json({
            success: false,
            error: 'User not found'
          });
        }
        
        try {
          // Verify current password
          const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);
          
          if (!isValidPassword) {
            return res.status(401).json({
              success: false,
              error: 'Current password is incorrect'
            });
          }
          
          // Hash new password
          const newPasswordHash = await bcrypt.hash(newPassword, 10);
          
          // Update password
          db.run(`
            UPDATE users 
            SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `, [newPasswordHash, decoded.userId], function(err) {
            if (err) {
              console.error('Error updating password:', err);
              return res.status(500).json({
                success: false,
                error: 'Failed to change password'
              });
            }
            
            if (this.changes === 0) {
              return res.status(400).json({
                success: false,
                error: 'Failed to update password'
              });
            }
            
            res.json({
              success: true,
              message: 'Password changed successfully'
            });
          });
        } catch (bcryptError) {
          console.error('Password processing error:', bcryptError);
          res.status(500).json({
            success: false,
            error: 'Failed to change password'
          });
        }
      });
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          error: 'Invalid token'
        });
      }
      
      console.error('Password change error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to change password'
      });
    }
  }
);

module.exports = router;
