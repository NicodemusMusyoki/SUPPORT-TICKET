const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { promisePool } = require('../config/db');
const router = express.Router();

router.use(authenticateToken);

// Get notifications for current user
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const [notifications] = await promisePool.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [userId]
    );
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Mark notification as read
router.put('/:id/read', async (req, res) => {
  try {
    await promisePool.query('UPDATE notifications SET is_read = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Mark all as read
router.put('/read-all', async (req, res) => {
  try {
    await promisePool.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Mark all read error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;