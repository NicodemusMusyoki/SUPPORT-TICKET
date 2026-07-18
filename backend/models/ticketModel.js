const { promisePool: db } = require('../config/db');
const categoryModel = require('./categoryModel');

const ticketModel = {
    async generateTicketNumber() {
        const [rows] = await db.query(
            "SELECT AUTO_INCREMENT FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tickets'"
        );
        let nextId = 1;
        if (rows.length > 0 && rows[0].AUTO_INCREMENT) {
            nextId = rows[0].AUTO_INCREMENT;
        }
        return `TKT-${nextId.toString().padStart(6, '0')}`;
    },

    async create(ticketData) {
        const { customer_id, subject, category, priority, description } = ticketData;
        const ticketNumber = await this.generateTicketNumber();
        let finalPriority = priority;
        if (!finalPriority && category) {
            finalPriority = await categoryModel.getPriorityByCategory(category);
        }
        const [result] = await db.query(
            `INSERT INTO tickets (ticket_number, customer_id, subject, category, priority, status, description) 
             VALUES (?, ?, ?, ?, ?, 'open', ?)`,
            [ticketNumber, customer_id, subject, category, finalPriority || 'medium', description]
        );
        await db.query(
            `INSERT INTO ticket_updates (ticket_id, user_id, message, is_internal) 
             VALUES (?, ?, ?, ?)`,
            [result.insertId, 1, `Ticket created: ${subject}`, 0]
        );
        return this.findById(result.insertId);
    },

    async findById(id) {
        const [rows] = await db.query(
            `SELECT t.*, u.name as customer_name, u.email as customer_email,
                    a.name as agent_name, a.email as agent_email, ag.phone as agent_phone
             FROM tickets t
             LEFT JOIN users u ON t.customer_id = u.id
             LEFT JOIN users a ON t.assigned_agent_id = a.id
             LEFT JOIN agents ag ON a.id = ag.user_id
             WHERE t.id = ?`,
            [id]
        );
        if (!rows[0]) return null;
        const [updates] = await db.query(
            `SELECT tu.*, u.name as user_name, u.role as user_role
             FROM ticket_updates tu
             LEFT JOIN users u ON tu.user_id = u.id
             WHERE tu.ticket_id = ?
             ORDER BY tu.created_at ASC`,
            [id]
        );
        const ticket = rows[0];
        ticket.updates = updates;
        return ticket;
    },

    async getByCustomerId(customerId, filters = {}) {
        let query = `SELECT t.*, u.name as agent_name
                     FROM tickets t
                     LEFT JOIN users u ON t.assigned_agent_id = u.id
                     WHERE t.customer_id = ?`;
        const params = [customerId];
        if (filters.status) {
            query += ` AND t.status = ?`;
            params.push(filters.status);
        }
        query += ` ORDER BY t.created_at DESC`;
        const [rows] = await db.query(query, params);
        return rows;
    },

    async getByAgentId(agentId, filters = {}) {
        let query = `SELECT t.*, u.name as customer_name, u.email as customer_email
                     FROM tickets t
                     LEFT JOIN users u ON t.customer_id = u.id
                     WHERE t.assigned_agent_id = ?`;
        const params = [agentId];
        if (filters.status) {
            query += ` AND t.status = ?`;
            params.push(filters.status);
        }
        query += ` ORDER BY 
                    CASE t.priority 
                        WHEN 'urgent' THEN 1
                        WHEN 'high' THEN 2
                        WHEN 'medium' THEN 3
                        WHEN 'low' THEN 4
                    END,
                    t.created_at ASC`;
        const [rows] = await db.query(query, params);
        return rows;
    },

    async getAll(filters = {}) {
        let query = `SELECT t.*, 
                            u.name as customer_name, u.email as customer_email,
                            a.name as agent_name
                     FROM tickets t
                     LEFT JOIN users u ON t.customer_id = u.id
                     LEFT JOIN users a ON t.assigned_agent_id = a.id
                     WHERE 1=1`;
        const params = [];
        if (filters.status) {
            query += ` AND t.status = ?`;
            params.push(filters.status);
        }
        if (filters.priority) {
            query += ` AND t.priority = ?`;
            params.push(filters.priority);
        }
        if (filters.category) {
            query += ` AND t.category = ?`;
            params.push(filters.category);
        }
        query += ` ORDER BY 
                    CASE t.priority 
                        WHEN 'urgent' THEN 1
                        WHEN 'high' THEN 2
                        WHEN 'medium' THEN 3
                        WHEN 'low' THEN 4
                    END,
                    t.created_at DESC`;
        const [rows] = await db.query(query, params);
        for (let ticket of rows) {
            const [updates] = await db.query(
                `SELECT tu.*, u.name as user_name, u.role as user_role
                 FROM ticket_updates tu
                 LEFT JOIN users u ON tu.user_id = u.id
                 WHERE tu.ticket_id = ?
                 ORDER BY tu.created_at ASC`,
                [ticket.id]
            );
            ticket.updates = updates;
        }
        return rows;
    },

    async updateStatus(ticketId, status, userId = null) {
        await db.query(`UPDATE tickets SET status = ? WHERE id = ?`, [status, ticketId]);
        await db.query(
            `INSERT INTO ticket_updates (ticket_id, user_id, message, is_internal) 
             VALUES (?, ?, ?, ?)`,
            [ticketId, userId, `Status changed to ${status}`, 1]
        );
        return true;
    },

    async assignToAgent(ticketId, agentId, assignedBy) {
        const connection = await db.getConnection();
        await connection.beginTransaction();
        try {
            await connection.query(`UPDATE tickets SET assigned_agent_id = ?, status = 'in_progress' WHERE id = ?`, [agentId, ticketId]);
            await connection.query(`UPDATE agents SET current_tickets = current_tickets + 1 WHERE user_id = ?`, [agentId]);
            await connection.query(
                `INSERT INTO ticket_updates (ticket_id, user_id, message, is_internal) 
                 VALUES (?, ?, ?, ?)`,
                [ticketId, assignedBy, `Assigned to agent ID: ${agentId}`, 1]
            );
            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    async addUpdate(ticketId, userId, message, isInternal = false) {
        await db.query(
            `INSERT INTO ticket_updates (ticket_id, user_id, message, is_internal) 
             VALUES (?, ?, ?, ?)`,
            [ticketId, userId, message, isInternal ? 1 : 0]
        );
        const [ticket] = await db.query(`SELECT status FROM tickets WHERE id = ?`, [ticketId]);
        if (ticket[0] && ticket[0].status === 'closed' && !isInternal) {
            await db.query(`UPDATE tickets SET status = 'open' WHERE id = ?`, [ticketId]);
        }
        return true;
    },

    async getStats() {
        const [total] = await db.query(`SELECT COUNT(*) as total FROM tickets`);
        const [open] = await db.query(`SELECT COUNT(*) as open FROM tickets WHERE status IN ('open', 'in_progress')`);
        const [closed] = await db.query(`SELECT COUNT(*) as closed FROM tickets WHERE status = 'closed'`);
        const [resolvedThisWeek] = await db.query(`
            SELECT COUNT(*) as count FROM tickets 
            WHERE status = 'resolved' AND WEEK(updated_at) = WEEK(NOW()) AND YEAR(updated_at) = YEAR(NOW())
        `);
        const [avgTime] = await db.query(`
            SELECT AVG(TIMESTAMPDIFF(HOUR, created_at, updated_at)) as avg_hours 
            FROM tickets WHERE status = 'closed'
        `);
        return {
            total: total[0].total,
            open: open[0].open,
            closed: closed[0].closed,
            resolvedThisWeek: resolvedThisWeek[0].count,
            avgResponseTime: avgTime[0].avg_hours || 0
        };
    },

    async getByPriority() {
        const [rows] = await db.query(`SELECT priority, COUNT(*) as count FROM tickets GROUP BY priority`);
        return rows;
    },

    async getByCategory() {
        const [rows] = await db.query(`SELECT category, COUNT(*) as count FROM tickets GROUP BY category`);
        return rows;
    }
};

module.exports = ticketModel;