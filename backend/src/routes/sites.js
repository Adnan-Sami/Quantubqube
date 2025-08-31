const express = require('express');
const { body, validationResult } = require('express-validator');
const { getDatabase } = require('../database/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all sites
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    
    // First get all sites with priority sorting
    db.all(`
      SELECT id, name, url, countries, carriers, messages, is_active, priority, created_at, updated_at 
      FROM sites 
      ORDER BY 
        is_active DESC,
        CASE priority 
          WHEN 'high' THEN 1
          WHEN 'medium' THEN 2
          WHEN 'low' THEN 3
          ELSE 2
        END,
        created_at DESC
    `, (err, sites) => {
      if (err) {
        console.error('Error fetching sites:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch sites'
        });
      }
      
      // Get the latest active message to show as recent message
      db.get('SELECT content FROM messages WHERE is_active = 1 ORDER BY created_at DESC LIMIT 1', (msgErr, latestMessage) => {
        if (msgErr) {
          console.error('Error fetching latest message:', msgErr);
        }
        
        // Parse JSON fields and add recent message
        const parsedSites = sites.map(site => ({
          ...site,
          countries: JSON.parse(site.countries || '[]'),
          carriers: JSON.parse(site.carriers || '[]'),
          recentMessage: latestMessage ? latestMessage.content : null,
          is_active: Boolean(site.is_active), // Convert to boolean
          priority: site.priority || 'medium' // Default to medium if null
        }));
        
        res.set({
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        });
        
        res.json({
          success: true,
          data: parsedSites,
          count: parsedSites.length
        });
      });
    });
  } catch (error) {
    console.error('Error fetching sites:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch sites'
    });
  }
});

// Get single site by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();
    db.get('SELECT * FROM sites WHERE id = ?', [id], (err, site) => {
      if (err) {
        console.error('Error fetching site:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch site'
        });
      }
      
      if (!site) {
        return res.status(404).json({
          success: false,
          error: 'Site not found'
        });
      }
      
      // Parse JSON fields
      const parsedSite = {
        ...site,
        countries: JSON.parse(site.countries || '[]'),
        carriers: JSON.parse(site.carriers || '[]')
      };
      
      res.json({
        success: true,
        data: parsedSite
      });
    });
  } catch (error) {
    console.error('Error fetching site:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch site'
    });
  }
});

// Create new site (requires authentication)
router.post('/', 
  authenticateToken,
  [
    body('name').trim().isLength({ min: 1 }).withMessage('Site name is required'),
    body('url').isURL().withMessage('Valid URL is required'),
    body('countries').isArray({ min: 1 }).withMessage('At least one country is required'),
    body('carriers').isArray({ min: 1 }).withMessage('At least one carrier is required'),
    body('messages').isInt({ min: 0 }).withMessage('Messages must be a non-negative integer'),
    body('is_active').optional().isBoolean().withMessage('is_active must be a boolean'),
    body('priority').optional().isIn(['high', 'medium', 'low']).withMessage('Priority must be high, medium, or low')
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
      
      const { name, url, countries, carriers, messages, is_active = true, priority = 'medium' } = req.body;
      const db = getDatabase();
      
      db.run(`
        INSERT INTO sites (name, url, countries, carriers, messages, is_active, priority)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [name, url, JSON.stringify(countries), JSON.stringify(carriers), messages, is_active, priority], function(err) {
        if (err) {
          console.error('Error creating site:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to create site'
          });
        }
        
        db.get('SELECT * FROM sites WHERE id = ?', [this.lastID], (err, newSite) => {
          if (err) {
            console.error('Error fetching created site:', err);
            return res.status(500).json({
              success: false,
              error: 'Site created but failed to fetch details'
            });
          }
          
          // Parse JSON fields
          const parsedSite = {
            ...newSite,
            countries: JSON.parse(newSite.countries),
            carriers: JSON.parse(newSite.carriers),
            is_active: Boolean(newSite.is_active),
            priority: newSite.priority || 'medium'
          };
          
          res.status(201).json({
            success: true,
            message: 'Site created successfully',
            data: parsedSite
          });
        });
      });
    } catch (error) {
      console.error('Error creating site:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create site'
      });
    }
  }
);

// Update site (requires authentication)
router.put('/:id', 
  authenticateToken,
  [
    body('name').trim().isLength({ min: 1 }).withMessage('Site name is required'),
    body('url').isURL().withMessage('Valid URL is required'),
    body('countries').isArray({ min: 1 }).withMessage('At least one country is required'),
    body('carriers').isArray({ min: 1 }).withMessage('At least one carrier is required'),
    body('messages').isInt({ min: 0 }).withMessage('Messages must be a non-negative integer'),
    body('is_active').optional().isBoolean().withMessage('is_active must be a boolean'),
    body('priority').optional().isIn(['high', 'medium', 'low']).withMessage('Priority must be high, medium, or low')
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
      const { name, url, countries, carriers, messages, is_active, priority } = req.body;
      const db = getDatabase();
      
      // Check if site exists
      db.get('SELECT id FROM sites WHERE id = ?', [id], (err, existingSite) => {
        if (err) {
          console.error('Error checking site existence:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to check site existence'
          });
        }
        
        if (!existingSite) {
          return res.status(404).json({
            success: false,
            error: 'Site not found'
          });
        }
        
        db.run(`
          UPDATE sites 
          SET name = ?, url = ?, countries = ?, carriers = ?, messages = ?, is_active = ?, priority = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `, [name, url, JSON.stringify(countries), JSON.stringify(carriers), messages, is_active, priority, id], function(err) {
          if (err) {
            console.error('Error updating site:', err);
            return res.status(500).json({
              success: false,
              error: 'Failed to update site'
            });
          }
          
          if (this.changes === 0) {
            return res.status(400).json({
              success: false,
              error: 'No changes were made'
            });
          }
          
          db.get('SELECT * FROM sites WHERE id = ?', [id], (err, updatedSite) => {
            if (err) {
              console.error('Error fetching updated site:', err);
              return res.status(500).json({
                success: false,
                error: 'Site updated but failed to fetch details'
              });
            }
            
            // Parse JSON fields
            const parsedSite = {
              ...updatedSite,
              countries: JSON.parse(updatedSite.countries),
              carriers: JSON.parse(updatedSite.carriers),
              is_active: Boolean(updatedSite.is_active),
              priority: updatedSite.priority || 'medium'
            };
            
            res.json({
              success: true,
              message: 'Site updated successfully',
              data: parsedSite
            });
          });
        });
      });
    } catch (error) {
      console.error('Error updating site:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update site'
      });
    }
  }
);

// Delete site (requires authentication)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();
    
    // Check if site exists
    db.get('SELECT id FROM sites WHERE id = ?', [id], (err, existingSite) => {
      if (err) {
        console.error('Error checking site existence:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to check site existence'
        });
      }
      
      if (!existingSite) {
        return res.status(404).json({
          success: false,
          error: 'Site not found'
        });
      }
      
      db.run('DELETE FROM sites WHERE id = ?', [id], function(err) {
        if (err) {
          console.error('Error deleting site:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to delete site'
          });
        }
        
        if (this.changes === 0) {
          return res.status(400).json({
            success: false,
            error: 'Failed to delete site'
          });
        }
        
        res.json({
          success: true,
          message: 'Site deleted successfully'
        });
      });
    });
  } catch (error) {
    console.error('Error deleting site:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete site'
    });
  }
});

module.exports = router;
