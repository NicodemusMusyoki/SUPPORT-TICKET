const { promisePool: db } = require('../config/db');

const notificationController = {
    // Fetch unread notifications for the logged-in user
    async getMyNotifications(req, res) {
        try {
            const [rows] = await db.query(
                "SELECT * FROM notifications WHERE user_id = ? AND is_read = 0 ORDER BY created_at DESC",
                [req.user.id]
            );
            res.json({ success: true, notifications: rows });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Mark a specific notification as read
    async markAsRead(req, res) {
        try {
            await db.query(
                "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
                [req.params.id, req.user.id]
            );
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

module.exports = notificationController;