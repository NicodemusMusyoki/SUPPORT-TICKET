const { promisePool: db } = require('../config/db');
const bcrypt = require('bcrypt');

const userModel = {
    // Helper method to safely parse skills
    safeParseSkills(skills) {
        if (!skills) return [];
        
        try {
            // If it's already an object/array, return it
            if (typeof skills === 'object') return skills;
            
            // If it's a string, parse it
            if (typeof skills === 'string') {
                // Check if it's an empty string
                if (skills.trim() === '') return [];
                return JSON.parse(skills);
            }
            
            return [];
        } catch (error) {
            console.error('Error parsing skills:', error);
            console.error('Raw skills value:', skills);
            return [];
        }
    },

    // Create a new user
    async create(userData) {
        const { email, password, name, role, ...specificData } = userData;
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Start transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();
        
        try {
            // Insert into users table
            const [userResult] = await connection.query(
                'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
                [email, hashedPassword, name, role || 'customer']
            );
            
            const userId = userResult.insertId;
            
            // Insert into role-specific table
            if (role === 'customer') {
                await connection.query(
                    'INSERT INTO customers (user_id, company, phone) VALUES (?, ?, ?)',
                    [userId, specificData.company || null, specificData.phone || null]
                );
            } else if (role === 'agent') {
                await connection.query(
                    'INSERT INTO agents (user_id, department, skills, max_tickets, phone) VALUES (?, ?, ?, ?, ?)',
                    [userId, specificData.department || null, JSON.stringify(specificData.skills || []), specificData.max_tickets || 5, specificData.phone || null]
                );
            }
            
            await connection.commit();
            
            return {
                id: userId,
                email,
                name,
                role: role || 'customer'
            };
            
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // Find user by email
    async findByEmail(email) {
        const [rows] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        return rows[0];
    },

    // Find user by ID
    async findById(id) {
        const [rows] = await db.query(
            'SELECT id, email, name, role, created_at FROM users WHERE id = ?',
            [id]
        );
        
        if (!rows[0]) return null;
        
        const user = rows[0];
        
        // Get role-specific data
        if (user.role === 'customer') {
            const [customerRows] = await db.query(
                'SELECT company, phone FROM customers WHERE user_id = ?',
                [id]
            );
            if (customerRows[0]) {
                user.company = customerRows[0].company;
                user.phone = customerRows[0].phone;
            }
        } else if (user.role === 'agent') {
            const [agentRows] = await db.query(
                'SELECT department, skills, is_available, current_tickets, max_tickets, phone FROM agents WHERE user_id = ?',
                [id]
            );
            if (agentRows[0]) {
                user.department = agentRows[0].department;
                user.skills = this.safeParseSkills(agentRows[0].skills);
                user.is_available = agentRows[0].is_available;
                user.current_tickets = agentRows[0].current_tickets;
                user.max_tickets = agentRows[0].max_tickets;
                user.phone = agentRows[0].phone;
            }
        }
        
        return user;
    },

    // Update user
    async update(id, updateData) {
        const { name, ...otherData } = updateData;
        
        const connection = await db.getConnection();
        await connection.beginTransaction();
        
        try {
            if (name) {
                await connection.query(
                    'UPDATE users SET name = ? WHERE id = ?',
                    [name, id]
                );
            }
            
            // First check user role to know which table to update
            const [userRows] = await connection.query(
                'SELECT role FROM users WHERE id = ?',
                [id]
            );
            
            if (userRows[0]) {
                const role = userRows[0].role;
                
                // Update role-specific tables if needed
                if (role === 'customer' && (otherData.company !== undefined || otherData.phone !== undefined)) {
                    await connection.query(
                        'UPDATE customers SET company = ?, phone = ? WHERE user_id = ?',
                        [otherData.company || null, otherData.phone || null, id]
                    );
                }
                
                if (role === 'agent' && (otherData.department !== undefined || otherData.skills !== undefined || otherData.phone !== undefined)) {
                    // Safely stringify skills if provided
                    const skillsValue = otherData.skills ? JSON.stringify(otherData.skills) : null;
                    await connection.query(
                        'UPDATE agents SET department = ?, skills = ?, phone = COALESCE(?, phone) WHERE user_id = ?',
                        [otherData.department || null, skillsValue, otherData.phone || null, id]
                    );
                }
            }
            
            await connection.commit();
            
            return await this.findById(id);
            
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // Get all agents
    async getAgents() {
        const [rows] = await db.query(`
            SELECT u.id, u.email, u.name, a.department, a.skills, 
                   a.is_available, a.current_tickets, a.max_tickets, a.phone
            FROM users u
            JOIN agents a ON u.id = a.user_id
            WHERE u.role = 'agent'
        `);
        
        return rows.map(agent => ({
            ...agent,
            skills: this.safeParseSkills(agent.skills)
        }));
    },

    // Get agent by ID
    async getAgentById(id) {
        const [rows] = await db.query(`
            SELECT u.id, u.email, u.name, a.department, a.skills, 
                   a.is_available, a.current_tickets, a.max_tickets, a.phone
            FROM users u
            JOIN agents a ON u.id = a.user_id
            WHERE u.id = ? AND u.role = 'agent'
        `, [id]);
        
        if (rows[0]) {
            rows[0].skills = this.safeParseSkills(rows[0].skills);
        }
        
        return rows[0];
    },

    // Update agent availability
    async updateAgentAvailability(agentId, isAvailable) {
        await db.query(
            'UPDATE agents SET is_available = ? WHERE user_id = ?',
            [isAvailable, agentId]
        );
        return { agentId, isAvailable };
    },

    // Update agent ticket count (increment or decrement)
    async updateAgentTicketCount(agentId, increment = true) {
        const connection = await db.getConnection();
        
        try {
            if (increment) {
                await connection.query(
                    'UPDATE agents SET current_tickets = current_tickets + 1 WHERE user_id = ?',
                    [agentId]
                );
            } else {
                await connection.query(
                    'UPDATE agents SET current_tickets = GREATEST(current_tickets - 1, 0) WHERE user_id = ?',
                    [agentId]
                );
            }
            
            // Get updated agent info
            const [rows] = await connection.query(
                'SELECT current_tickets, max_tickets FROM agents WHERE user_id = ?',
                [agentId]
            );
            
            return rows[0];
        } finally {
            connection.release();
        }
    },

    // Get available agents (not at max capacity)
    async getAvailableAgents(department = null) {
        let query = `
            SELECT u.id, u.email, u.name, a.department, a.skills, 
                   a.is_available, a.current_tickets, a.max_tickets, a.phone
            FROM users u
            JOIN agents a ON u.id = a.user_id
            WHERE u.role = 'agent' 
            AND a.is_available = 1 
            AND a.current_tickets < a.max_tickets
        `;
        
        const params = [];
        
        if (department) {
            query += ' AND a.department = ?';
            params.push(department);
        }
        
        const [rows] = await db.query(query, params);
        
        return rows.map(agent => ({
            ...agent,
            skills: this.safeParseSkills(agent.skills)
        }));
    },

    // Delete user (soft delete or hard delete based on requirements)
    async delete(id) {
        const connection = await db.getConnection();
        await connection.beginTransaction();
        
        try {
            // Get user role first
            const [userRows] = await connection.query(
                'SELECT role FROM users WHERE id = ?',
                [id]
            );
            
            if (userRows[0]) {
                const role = userRows[0].role;
                
                // Delete from role-specific table
                if (role === 'customer') {
                    await connection.query('DELETE FROM customers WHERE user_id = ?', [id]);
                } else if (role === 'agent') {
                    await connection.query('DELETE FROM agents WHERE user_id = ?', [id]);
                }
                
                // Delete from users table
                await connection.query('DELETE FROM users WHERE id = ?', [id]);
            }
            
            await connection.commit();
            return true;
            
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // ==================== PASSWORD RESET METHODS ====================

    // Save reset token for password reset
    async saveResetToken(userId, token, expires) {
        await db.query(
            'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
            [token, expires, userId]
        );
    },

    // Find user by reset token (valid and not expired)
    async findByResetToken(token) {
        const [rows] = await db.query(
            'SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
            [token]
        );
        return rows[0];
    },

    // Update user password
    async updatePassword(userId, hashedPassword) {
        await db.query(
            'UPDATE users SET password_hash = ? WHERE id = ?',
            [hashedPassword, userId]
        );
    },

    // Clear reset token after successful password reset
    async clearResetToken(userId) {
        await db.query(
            'UPDATE users SET reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
            [userId]
        );
    }
};

module.exports = userModel;