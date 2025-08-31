const express = require('express');
const { body, validationResult } = require('express-validator');
const { getDatabase } = require('../database/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all active messages
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    
    db.all(`
      SELECT m.*, u.username as created_by_username 
      FROM messages m 
      LEFT JOIN users u ON m.created_by = u.id 
      WHERE m.is_active = 1 
      ORDER BY m.priority DESC, m.created_at DESC
    `, (err, messages) => {
      if (err) {
        console.error('Error fetching messages:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch messages'
        });
      }
      
      res.json({
        success: true,
        data: messages || [],
        count: messages ? messages.length : 0
      });
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch messages'
    });
  }
});

// Get all messages (including inactive) - for admin
router.get('/admin', authenticateToken, (req, res) => {
  try {
    const db = getDatabase();
    
    db.all(`
      SELECT m.*, u.username as created_by_username 
      FROM messages m 
      LEFT JOIN users u ON m.created_by = u.id 
      ORDER BY m.created_at DESC
    `, (err, messages) => {
      if (err) {
        console.error('Error fetching all messages:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch messages'
        });
      }
      
      res.json({
        success: true,
        data: messages || [],
        count: messages ? messages.length : 0
      });
    });
  } catch (error) {
    console.error('Error fetching all messages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch messages'
    });
  }
});

// Get single message by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();
    
    db.get(`
      SELECT m.*, u.username as created_by_username 
      FROM messages m 
      LEFT JOIN users u ON m.created_by = u.id 
      WHERE m.id = ?
    `, [id], (err, message) => {
      if (err) {
        console.error('Error fetching message:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch message'
        });
      }
      
      if (!message) {
        return res.status(404).json({
          success: false,
          error: 'Message not found'
        });
      }
      
      res.json({
        success: true,
        data: message
      });
    });
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch message'
    });
  }
});

// Create new message (requires authentication)
router.post('/', 
  authenticateToken,
  [
    body('title').trim().isLength({ min: 1 }).withMessage('Title is required'),
    body('content').trim().isLength({ min: 1 }).withMessage('Content is required'),
    body('type').optional().isIn(['general', 'announcement', 'alert', 'info']).withMessage('Invalid message type'),
    body('priority').optional().isInt({ min: 1, max: 10 }).withMessage('Priority must be between 1 and 10'),
    body('is_active').optional().isBoolean().withMessage('is_active must be boolean')
  ],
  (req, res) => {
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
      
      const { title, content, type = 'general', priority = 1, is_active = true } = req.body;
      const createdBy = req.user.userId;
      const db = getDatabase();
      
      db.run(`
        INSERT INTO messages (title, content, type, priority, is_active, created_by)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [title, content, type, priority, is_active ? 1 : 0, createdBy], function(err) {
        if (err) {
          console.error('Error creating message:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to create message'
          });
        }
        
        db.get(`
          SELECT m.*, u.username as created_by_username 
          FROM messages m 
          LEFT JOIN users u ON m.created_by = u.id 
          WHERE m.id = ?
        `, [this.lastID], (err, newMessage) => {
          if (err) {
            console.error('Error fetching created message:', err);
            return res.status(500).json({
              success: false,
              error: 'Message created but failed to fetch details'
            });
          }
          
          res.status(201).json({
            success: true,
            message: 'Message created successfully',
            data: newMessage
          });
        });
      });
    } catch (error) {
      console.error('Error creating message:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create message'
      });
    }
  }
);

// Update message (requires authentication)
router.put('/:id', 
  authenticateToken,
  [
    body('title').trim().isLength({ min: 1 }).withMessage('Title is required'),
    body('content').trim().isLength({ min: 1 }).withMessage('Content is required'),
    body('type').optional().isIn(['general', 'announcement', 'alert', 'info']).withMessage('Invalid message type'),
    body('priority').optional().isInt({ min: 1, max: 10 }).withMessage('Priority must be between 1 and 10'),
    body('is_active').optional().isBoolean().withMessage('is_active must be boolean')
  ],
  (req, res) => {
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
      
      const { id } = req.params;
      const { title, content, type = 'general', priority = 1, is_active = true } = req.body;
      const db = getDatabase();
      
      // Check if message exists
      db.get('SELECT id FROM messages WHERE id = ?', [id], (err, existingMessage) => {
        if (err) {
          console.error('Error checking message existence:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to check message existence'
          });
        }
        
        if (!existingMessage) {
          return res.status(404).json({
            success: false,
            error: 'Message not found'
          });
        }
        
        db.run(`
          UPDATE messages 
          SET title = ?, content = ?, type = ?, priority = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `, [title, content, type, priority, is_active ? 1 : 0, id], function(err) {
          if (err) {
            console.error('Error updating message:', err);
            return res.status(500).json({
              success: false,
              error: 'Failed to update message'
            });
          }
          
          if (this.changes === 0) {
            return res.status(400).json({
              success: false,
              error: 'No changes were made'
            });
          }
          
          db.get(`
            SELECT m.*, u.username as created_by_username 
            FROM messages m 
            LEFT JOIN users u ON m.created_by = u.id 
            WHERE m.id = ?
          `, [id], (err, updatedMessage) => {
            if (err) {
              console.error('Error fetching updated message:', err);
              return res.status(500).json({
                success: false,
                error: 'Message updated but failed to fetch details'
              });
            }
            
            res.json({
              success: true,
              message: 'Message updated successfully',
              data: updatedMessage
            });
          });
        });
      });
    } catch (error) {
      console.error('Error updating message:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update message'
      });
    }
  }
);

// Delete message (requires authentication)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();
    
    // Check if message exists
    db.get('SELECT id FROM messages WHERE id = ?', [id], (err, existingMessage) => {
      if (err) {
        console.error('Error checking message existence:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to check message existence'
        });
      }
      
      if (!existingMessage) {
        return res.status(404).json({
          success: false,
          error: 'Message not found'
        });
      }
      
      db.run('DELETE FROM messages WHERE id = ?', [id], function(err) {
        if (err) {
          console.error('Error deleting message:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to delete message'
          });
        }
        
        if (this.changes === 0) {
          return res.status(400).json({
            success: false,
            error: 'Failed to delete message'
          });
        }
        
        res.json({
          success: true,
          message: 'Message deleted successfully'
        });
      });
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete message'
    });
  }
});

// Toggle message active status (requires authentication)
router.patch('/:id/toggle', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();
    
    // Get current status
    db.get('SELECT id, is_active FROM messages WHERE id = ?', [id], (err, message) => {
      if (err) {
        console.error('Error fetching message:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch message'
        });
      }
      
      if (!message) {
        return res.status(404).json({
          success: false,
          error: 'Message not found'
        });
      }
      
      const newStatus = message.is_active ? 0 : 1;
      
      db.run(`
        UPDATE messages 
        SET is_active = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [newStatus, id], function(err) {
        if (err) {
          console.error('Error toggling message status:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to toggle message status'
          });
        }
        
        res.json({
          success: true,
          message: `Message ${newStatus ? 'activated' : 'deactivated'} successfully`,
          data: { id: id, is_active: newStatus }
        });
      });
    });
  } catch (error) {
    console.error('Error toggling message status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle message status'
    });
  }
});

module.exports = router;
