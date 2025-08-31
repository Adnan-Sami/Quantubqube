const express = require('express');
const { body, validationResult } = require('express-validator');
const { getDatabase } = require('../database/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all sites
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    db.all('SELECT * FROM sites ORDER BY created_at DESC', (err, sites) => {
      if (err) {
        console.error('Error fetching sites:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch sites'
        });
      }
      
      // Parse JSON fields
      const parsedSites = sites.map(site => ({
        ...site,
        countries: JSON.parse(site.countries || '[]'),
        carriers: JSON.parse(site.carriers || '[]')
      }));
      
      res.json({
        success: true,
        data: parsedSites,
        count: parsedSites.length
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
    body('messages').isInt({ min: 0 }).withMessage('Messages must be a non-negative integer')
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
      
      const { name, url, countries, carriers, messages } = req.body;
      const db = getDatabase();
      
      db.run(`
        INSERT INTO sites (name, url, countries, carriers, messages)
        VALUES (?, ?, ?, ?, ?)
      `, [name, url, JSON.stringify(countries), JSON.stringify(carriers), messages], function(err) {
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
            carriers: JSON.parse(newSite.carriers)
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
    body('messages').isInt({ min: 0 }).withMessage('Messages must be a non-negative integer')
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
      const { name, url, countries, carriers, messages } = req.body;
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
          SET name = ?, url = ?, countries = ?, carriers = ?, messages = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `, [name, url, JSON.stringify(countries), JSON.stringify(carriers), messages, id], function(err) {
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
              carriers: JSON.parse(updatedSite.carriers)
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
