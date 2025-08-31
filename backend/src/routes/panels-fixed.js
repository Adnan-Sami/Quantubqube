const express = require('express');
const { body, validationResult } = require('express-validator');
const { getDatabase } = require('../database/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all panel members with their monthly data
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    
    // Get panel members
    db.all('SELECT * FROM panel_members ORDER BY created_at DESC', (err, members) => {
      if (err) {
        console.error('Error fetching panel members:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch panel members'
        });
      }
      
      if (members.length === 0) {
        return res.json({
          success: true,
          data: [],
          count: 0
        });
      }
      
      let processedMembers = 0;
      const membersWithData = [];
      
      members.forEach((member, index) => {
        db.all(`
          SELECT * FROM monthly_data 
          WHERE member_id = ? 
          ORDER BY pay_date DESC
        `, [member.id], (err, monthlyData) => {
          if (err) {
            console.error('Error fetching monthly data:', err);
            return res.status(500).json({
              success: false,
              error: 'Failed to fetch monthly data'
            });
          }
          
          membersWithData[index] = {
            ...member,
            monthlyData: monthlyData || []
          };
          
          processedMembers++;
          if (processedMembers === members.length) {
            res.json({
              success: true,
              data: membersWithData,
              count: membersWithData.length
            });
          }
        });
      });
    });
  } catch (error) {
    console.error('Error fetching panel members:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch panel members'
    });
  }
});

// Get single panel member by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();
    
    db.get('SELECT * FROM panel_members WHERE id = ?', [id], (err, member) => {
      if (err) {
        console.error('Error fetching panel member:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch panel member'
        });
      }
      
      if (!member) {
        return res.status(404).json({
          success: false,
          error: 'Panel member not found'
        });
      }
      
      // Get monthly data for this member
      db.all(`
        SELECT * FROM monthly_data 
        WHERE member_id = ? 
        ORDER BY pay_date DESC
      `, [member.id], (err, monthlyData) => {
        if (err) {
          console.error('Error fetching monthly data:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to fetch monthly data'
          });
        }
        
        res.json({
          success: true,
          data: {
            ...member,
            monthlyData: monthlyData || []
          }
        });
      });
    });
  } catch (error) {
    console.error('Error fetching panel member:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch panel member'
    });
  }
});

// Create new panel member (requires authentication)
router.post('/', 
  authenticateToken,
  [
    body('name').trim().isLength({ min: 1 }).withMessage('Name is required'),
    body('role').isIn(['Leader', 'Sub Leader', 'Lead Generator']).withMessage('Invalid role'),
    body('photo').optional().trim()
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
      
      const { name, role, photo } = req.body;
      const db = getDatabase();
      
      db.run(`
        INSERT INTO panel_members (name, role, photo)
        VALUES (?, ?, ?)
      `, [name, role, photo || '/api/placeholder/40/40'], function(err) {
        if (err) {
          console.error('Error creating panel member:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to create panel member'
          });
        }
        
        db.get('SELECT * FROM panel_members WHERE id = ?', [this.lastID], (err, newMember) => {
          if (err) {
            console.error('Error fetching created panel member:', err);
            return res.status(500).json({
              success: false,
              error: 'Panel member created but failed to fetch details'
            });
          }
          
          res.status(201).json({
            success: true,
            message: 'Panel member created successfully',
            data: {
              ...newMember,
              monthlyData: []
            }
          });
        });
      });
    } catch (error) {
      console.error('Error creating panel member:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create panel member'
      });
    }
  }
);

// Update panel member (requires authentication)
router.put('/:id', 
  authenticateToken,
  [
    body('name').trim().isLength({ min: 1 }).withMessage('Name is required'),
    body('role').isIn(['Leader', 'Sub Leader', 'Lead Generator']).withMessage('Invalid role'),
    body('photo').optional().trim()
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
      const { name, role, photo } = req.body;
      const db = getDatabase();
      
      // Check if panel member exists
      db.get('SELECT id FROM panel_members WHERE id = ?', [id], (err, existingMember) => {
        if (err) {
          console.error('Error checking panel member existence:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to check panel member existence'
          });
        }
        
        if (!existingMember) {
          return res.status(404).json({
            success: false,
            error: 'Panel member not found'
          });
        }
        
        db.run(`
          UPDATE panel_members 
          SET name = ?, role = ?, photo = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `, [name, role, photo || '/api/placeholder/40/40', id], function(err) {
          if (err) {
            console.error('Error updating panel member:', err);
            return res.status(500).json({
              success: false,
              error: 'Failed to update panel member'
            });
          }
          
          if (this.changes === 0) {
            return res.status(400).json({
              success: false,
              error: 'No changes were made'
            });
          }
          
          db.get('SELECT * FROM panel_members WHERE id = ?', [id], (err, updatedMember) => {
            if (err) {
              console.error('Error fetching updated panel member:', err);
              return res.status(500).json({
                success: false,
                error: 'Panel member updated but failed to fetch details'
              });
            }
            
            // Get monthly data for updated member
            db.all(`
              SELECT * FROM monthly_data 
              WHERE member_id = ? 
              ORDER BY pay_date DESC
            `, [id], (err, monthlyData) => {
              if (err) {
                console.error('Error fetching monthly data:', err);
                return res.status(500).json({
                  success: false,
                  error: 'Panel member updated but failed to fetch monthly data'
                });
              }
              
              res.json({
                success: true,
                message: 'Panel member updated successfully',
                data: {
                  ...updatedMember,
                  monthlyData: monthlyData || []
                }
              });
            });
          });
        });
      });
    } catch (error) {
      console.error('Error updating panel member:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update panel member'
      });
    }
  }
);

// Delete panel member (requires authentication)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const db = getDatabase();
    
    // Check if panel member exists
    db.get('SELECT id FROM panel_members WHERE id = ?', [id], (err, existingMember) => {
      if (err) {
        console.error('Error checking panel member existence:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to check panel member existence'
        });
      }
      
      if (!existingMember) {
        return res.status(404).json({
          success: false,
          error: 'Panel member not found'
        });
      }
      
      // Delete monthly data first (due to foreign key constraint)
      db.run('DELETE FROM monthly_data WHERE member_id = ?', [id], (err) => {
        if (err) {
          console.error('Error deleting monthly data:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to delete associated monthly data'
          });
        }
        
        // Then delete the panel member
        db.run('DELETE FROM panel_members WHERE id = ?', [id], function(err) {
          if (err) {
            console.error('Error deleting panel member:', err);
            return res.status(500).json({
              success: false,
              error: 'Failed to delete panel member'
            });
          }
          
          if (this.changes === 0) {
            return res.status(400).json({
              success: false,
              error: 'Failed to delete panel member'
            });
          }
          
          res.json({
            success: true,
            message: 'Panel member deleted successfully'
          });
        });
      });
    });
  } catch (error) {
    console.error('Error deleting panel member:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete panel member'
    });
  }
});

// Add monthly data for a panel member (requires authentication)
router.post('/:id/monthly-data', 
  authenticateToken,
  [
    body('month').trim().isLength({ min: 1 }).withMessage('Month is required'),
    body('datesWorked').isInt({ min: 0 }).withMessage('Dates worked must be a non-negative integer'),
    body('workingHours').isInt({ min: 0 }).withMessage('Working hours must be a non-negative integer'),
    body('payout').isFloat({ min: 0 }).withMessage('Payout must be a non-negative number'),
    body('totalPaid').isFloat({ min: 0 }).withMessage('Total paid must be a non-negative number'),
    body('payDate').isISO8601().withMessage('Pay date must be a valid date')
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
      const { month, datesWorked, workingHours, payout, totalPaid, payDate } = req.body;
      const db = getDatabase();
      
      // Check if panel member exists
      db.get('SELECT id FROM panel_members WHERE id = ?', [id], (err, existingMember) => {
        if (err) {
          console.error('Error checking panel member existence:', err);
          return res.status(500).json({
            success: false,
            error: 'Failed to check panel member existence'
          });
        }
        
        if (!existingMember) {
          return res.status(404).json({
            success: false,
            error: 'Panel member not found'
          });
        }
        
        db.run(`
          INSERT INTO monthly_data (member_id, month, dates_worked, working_hours, payout, total_paid, pay_date)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [id, month, datesWorked, workingHours, payout, totalPaid, payDate], function(err) {
          if (err) {
            console.error('Error creating monthly data:', err);
            return res.status(500).json({
              success: false,
              error: 'Failed to create monthly data'
            });
          }
          
          db.get('SELECT * FROM monthly_data WHERE id = ?', [this.lastID], (err, newMonthlyData) => {
            if (err) {
              console.error('Error fetching created monthly data:', err);
              return res.status(500).json({
                success: false,
                error: 'Monthly data created but failed to fetch details'
              });
            }
            
            res.status(201).json({
              success: true,
              message: 'Monthly data created successfully',
              data: newMonthlyData
            });
          });
        });
      });
    } catch (error) {
      console.error('Error creating monthly data:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create monthly data'
      });
    }
  }
);

module.exports = router;
