const { promisePool } = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const authController = {
    // Register customer (public) - ADDED phone
    async registerCustomer(req, res) {
        try {
            const { email, password, name, company, phone } = req.body;

            if (!email || !password || !name) {
                return res.status(400).json({ success: false, message: 'Email, password, and name are required' });
            }

            const [existing] = await promisePool.query('SELECT id FROM users WHERE email = ?', [email]);
            if (existing.length > 0) {
                return res.status(400).json({ success: false, message: 'Email already registered' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const [result] = await promisePool.query(
                'INSERT INTO users (name, email, password_hash, role, company, phone) VALUES (?, ?, ?, "customer", ?, ?)',
                [name, email, hashedPassword, company || '', phone || '']
            );

            res.status(201).json({
                success: true,
                message: 'Customer account created successfully',
                user: { id: result.insertId, name, email, role: 'customer', company, phone }
            });
        } catch (error) {
            console.error('Customer registration error:', error);
            res.status(500).json({ success: false, message: 'Server error during registration' });
        }
    },

    // Login user
    async login(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ success: false, message: 'Email and password are required' });
            }

            const [users] = await promisePool.query('SELECT * FROM users WHERE email = ?', [email]);

            if (users.length === 0) {
                return res.status(401).json({ success: false, message: 'Invalid email or password' });
            }

            const user = users[0];
            const validPassword = await bcrypt.compare(password, user.password_hash);

            if (!validPassword) {
                return res.status(401).json({ success: false, message: 'Invalid email or password' });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email, role: user.role },
                process.env.JWT_SECRET || 'your_secret_key',
                { expiresIn: '7d' }
            );

            const { password_hash, reset_token, reset_token_expires, ...userWithoutPassword } = user;

            res.json({
                success: true,
                message: 'Login successful',
                token,
                user: userWithoutPassword
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ success: false, message: 'Server error during login' });
        }
    },

    // Logout user
    async logout(req, res) {
        if (req.session) {
            req.session.destroy((err) => {
                if (err) {
                    return res.status(500).json({ success: false, message: 'Could not log out' });
                }
                res.clearCookie('connect.sid');
                res.json({ success: true, message: 'Logged out successfully' });
            });
        } else {
            res.json({ success: true, message: 'Logged out successfully' });
        }
    },

    // Get current user profile - ADDED phone
    async getProfile(req, res) {
        try {
            const [users] = await promisePool.query(
                'SELECT id, name, email, role, profile_picture, company, phone, created_at FROM users WHERE id = ?',
                [req.user.id]
            );
            if (users.length === 0) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }
            res.json({ success: true, user: users[0] });
        } catch (error) {
            console.error('Get profile error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Update user profile - ADDED phone
    async updateProfile(req, res) {
        try {
            const { name, email, company, phone } = req.body;

            await promisePool.query(
                'UPDATE users SET name = ?, email = ?, company = ?, phone = ? WHERE id = ?',
                [name, email, company || '', phone || '', req.user.id]
            );

            const [updated] = await promisePool.query(
                'SELECT id, name, email, role, profile_picture, company, phone, created_at FROM users WHERE id = ?',
                [req.user.id]
            );

            res.json({
                success: true,
                message: 'Profile updated successfully',
                user: updated[0]
            });
        } catch (error) {
            console.error('Update profile error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Get all agents - ADDED phone from users table
    async getAgents(req, res) {
        try {
            const [agents] = await promisePool.query(
                `SELECT u.id, u.name, u.email, u.phone, a.department, a.skills, a.is_available, a.current_tickets, a.max_tickets
                 FROM users u
                 JOIN agents a ON u.id = a.user_id
                 WHERE u.role = 'agent'
                 ORDER BY u.name ASC`
            );
            res.json({ success: true, agents });
        } catch (error) {
            console.error('Get agents error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Get all users (admin only) - ADDED phone
    async getAllUsers(req, res) {
        try {
            const [users] = await promisePool.query(
                `SELECT u.id, u.name, u.email, u.role, u.company, u.phone, u.created_at, u.profile_picture,
                        a.department, a.skills, a.is_available, a.current_tickets, a.max_tickets
                 FROM users u
                 LEFT JOIN agents a ON u.id = a.user_id
                 ORDER BY u.id DESC`
            );
            res.json({ success: true, users });
        } catch (error) {
            console.error('Get users error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Register agent (admin only) - ADDED phone
    async registerAgent(req, res) {
        try {
            const { email, password, name, department, skills, max_tickets, phone } = req.body;

            if (!email || !password || !name) {
                return res.status(400).json({ success: false, message: 'Email, password, and name are required' });
            }

            const [existing] = await promisePool.query('SELECT id FROM users WHERE email = ?', [email]);
            if (existing.length > 0) {
                return res.status(400).json({ success: false, message: 'Email already registered' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const [result] = await promisePool.query(
                'INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, "agent", ?)',
                [name, email, hashedPassword, phone || '']
            );

            // Insert into agents table
            await promisePool.query(
                'INSERT INTO agents (user_id, department, skills, max_tickets) VALUES (?, ?, ?, ?)',
                [result.insertId, department || 'Support', skills || '', max_tickets || 5]
            );

            res.status(201).json({
                success: true,
                message: 'Agent account created successfully',
                user: { id: result.insertId, name, email, role: 'agent', phone }
            });
        } catch (error) {
            console.error('Agent registration error:', error);
            res.status(500).json({ success: false, message: 'Server error during registration' });
        }
    },

    // Update agent availability
    async updateAvailability(req, res) {
        try {
            const { isAvailable } = req.body;
            await promisePool.query(
                'UPDATE agents SET is_available = ? WHERE user_id = ?',
                [isAvailable, req.user.id]
            );
            res.json({ success: true, message: `Agent is now ${isAvailable ? 'available' : 'unavailable'}` });
        } catch (error) {
            console.error('Update availability error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Delete user (admin only)
    async deleteUser(req, res) {
        try {
            const userId = req.params.id;

            if (parseInt(userId) === req.user.id) {
                return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
            }

            // Delete from agents table first if exists
            await promisePool.query('DELETE FROM agents WHERE user_id = ?', [userId]);
            // Delete the user
            await promisePool.query('DELETE FROM users WHERE id = ?', [userId]);

            res.json({ success: true, message: 'User deleted successfully' });
        } catch (error) {
            console.error('Delete user error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Update user (admin only) - ADDED phone
    async updateUser(req, res) {
        try {
            const userId = req.params.id;
            const { name, email, role, company, phone } = req.body;

            const [existing] = await promisePool.query('SELECT id FROM users WHERE id = ?', [userId]);
            if (existing.length === 0) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            await promisePool.query(
                'UPDATE users SET name = ?, email = ?, role = ?, company = ?, phone = ? WHERE id = ?',
                [name, email, role, company || '', phone || '', userId]
            );

            res.json({ success: true, message: 'User updated successfully' });
        } catch (error) {
            console.error('Admin update user error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Upload profile picture
    async uploadProfilePicture(req, res) {
        try {
            const userId = req.user.id;
            const { profilePicture } = req.body;

            if (!profilePicture) {
                return res.status(400).json({ success: false, message: 'No image provided' });
            }

            await promisePool.query('UPDATE users SET profile_picture = ? WHERE id = ?', [profilePicture, userId]);

            const [users] = await promisePool.query(
                'SELECT id, name, email, role, profile_picture, phone FROM users WHERE id = ?',
                [userId]
            );

            res.json({
                success: true,
                message: 'Profile picture updated successfully',
                user: users[0]
            });
        } catch (error) {
            console.error('Upload profile picture error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // ==================== PASSWORD RESET METHODS ====================

    async forgotPassword(req, res) {
        try {
            const { email } = req.body;

            if (!email) {
                return res.status(400).json({ success: false, message: 'Email is required' });
            }

            const [users] = await promisePool.query('SELECT id, name FROM users WHERE email = ?', [email]);
            if (users.length === 0) {
                return res.status(404).json({ success: false, message: 'No account found with this email' });
            }

            const resetToken = crypto.randomBytes(32).toString('hex');
            const resetExpires = new Date(Date.now() + 3600000);

            // Save token to database
            await promisePool.query(
                'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
                [resetToken, resetExpires, users[0].id]
            );

            const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

            console.log('=========================================');
            console.log('PASSWORD RESET LINK:', resetUrl);
            console.log('=========================================');

            res.json({ success: true, message: 'Password reset link has been sent to your email' });
        } catch (error) {
            console.error('Forgot password error:', error);
            res.status(500).json({ success: false, message: 'Error sending reset email' });
        }
    },

    async resetPassword(req, res) {
        try {
            const { token } = req.params;
            const { password } = req.body;

            if (!password || password.length < 6) {
                return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
            }

            // Find user by reset token
            const [users] = await promisePool.query(
                'SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
                [token]
            );

            if (users.length === 0) {
                return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            // Update password and clear reset token
            await promisePool.query(
                'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
                [hashedPassword, users[0].id]
            );

            res.json({ success: true, message: 'Password reset successfully' });
        } catch (error) {
            console.error('Reset password error:', error);
            res.status(500).json({ success: false, message: 'Error resetting password' });
        }
    }
};

module.exports = authController;