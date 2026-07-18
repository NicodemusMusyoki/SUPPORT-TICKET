const { promisePool } = require('../config/db');

const ticketController = {
  async createTicket(req, res) {
    try {
      const { category, subject, description } = req.body;
      const customerId = req.user.id;
      const ticketNumber = 'TKT-' + Date.now();

      const query = 'INSERT INTO tickets (ticket_number, customer_id, category, subject, description, status, created_at) VALUES (?, ?, ?, ?, ?, "new", NOW())';
      const [result] = await promisePool.query(query, [ticketNumber, customerId, category || 'General', subject, description]);
      res.json({ success: true, ticketId: result.insertId, ticketNumber });
    } catch (error) {
      console.error('Create ticket error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async getMyTickets(req, res) {
    try {
      const customerId = req.user.id;
      const query = `SELECT t.*, u.name as customer_name, a.name as agent_name, a.phone as agent_phone
                    FROM tickets t
                    LEFT JOIN users u ON t.customer_id = u.id
                    LEFT JOIN users a ON t.assigned_agent_id = a.id
                    WHERE t.customer_id = ?
                    ORDER BY t.id DESC`;
      const [tickets] = await promisePool.query(query, [customerId]);
      res.json({ success: true, tickets });
    } catch (error) {
      console.error('Get my tickets error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async getAssignedTickets(req, res) {
    try {
      const agentId = req.user.id;
      const query = `SELECT t.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
                    FROM tickets t
                    LEFT JOIN users u ON t.customer_id = u.id
                    WHERE t.assigned_agent_id = ?
                    ORDER BY t.id DESC`;
      const [tickets] = await promisePool.query(query, [agentId]);
      res.json({ success: true, tickets });
    } catch (error) {
      console.error('Get assigned tickets error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async getAllTickets(req, res) {
    try {
      const query = `SELECT t.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone,
                            a.name as agent_name, a.phone as agent_phone
                    FROM tickets t
                    LEFT JOIN users u ON t.customer_id = u.id
                    LEFT JOIN users a ON t.assigned_agent_id = a.id
                    ORDER BY t.id DESC`;
      const [tickets] = await promisePool.query(query);
      res.json({ success: true, tickets });
    } catch (error) {
      console.error('Get all tickets error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async getTicket(req, res) {
    try {
      const query = `SELECT t.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone,
                            a.name as agent_name, a.phone as agent_phone
                    FROM tickets t
                    LEFT JOIN users u ON t.customer_id = u.id
                    LEFT JOIN users a ON t.assigned_agent_id = a.id
                    WHERE t.id = ?`;
      const [tickets] = await promisePool.query(query, [req.params.id]);
      if (tickets.length === 0) {
        return res.status(404).json({ success: false, message: 'Ticket not found' });
      }
      const updatesQuery = `SELECT tu.*, u.name as user_name, u.role as user_role
                           FROM ticket_updates tu
                           LEFT JOIN users u ON tu.user_id = u.id
                           WHERE tu.ticket_id = ?
                           ORDER BY tu.created_at ASC`;
      const [updates] = await promisePool.query(updatesQuery, [req.params.id]);
      tickets[0].updates = updates;
      res.json({ success: true, ticket: tickets[0] });
    } catch (error) {
      console.error('Get ticket error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async addUpdate(req, res) {
    try {
      const { message } = req.body;
      const userRole = req.user.role;
      const query = 'INSERT INTO ticket_updates (ticket_id, user_id, user_role, message, created_at) VALUES (?, ?, ?, ?, NOW())';
      await promisePool.query(query, [req.params.id, req.user.id, userRole, message]);
      await promisePool.query('UPDATE tickets SET updated_at = NOW() WHERE id = ?', [req.params.id]);
      res.json({ success: true });
    } catch (error) {
      console.error('Add update error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async updateStatus(req, res) {
    try {
      const { status } = req.body;
      let validStatus = status;

      if (status === 'open') validStatus = 'new';
      if (status === 'in_progress') validStatus = 'in-progress';

      const query = 'UPDATE tickets SET status = ?, updated_at = NOW() WHERE id = ?';
      await promisePool.query(query, [validStatus, req.params.id]);

      if (validStatus === 'resolved') {
        await promisePool.query('UPDATE tickets SET resolved_at = NOW() WHERE id = ?', [req.params.id]);
      }
      if (validStatus === 'closed') {
        await promisePool.query('UPDATE tickets SET closed_at = NOW() WHERE id = ?', [req.params.id]);
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Update status error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async assignTicket(req, res) {
    try {
      const { agent_id } = req.body;
      const query = 'UPDATE tickets SET assigned_agent_id = ?, status = "assigned", updated_at = NOW() WHERE id = ?';
      await promisePool.query(query, [agent_id, req.params.id]);
      res.json({ success: true });
    } catch (error) {
      console.error('Assign ticket error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async getStats(req, res) {
    try {
      const query = `SELECT 
                      COUNT(*) as total,
                      SUM(CASE WHEN status IN ('new', 'open') THEN 1 ELSE 0 END) as open,
                      SUM(CASE WHEN status IN ('assigned', 'in-progress') THEN 1 ELSE 0 END) as in_progress,
                      SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
                      SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed
                    FROM tickets`;
      const [result] = await promisePool.query(query);
      res.json({ success: true, stats: result[0] });
    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async getWeeklyStats(req, res) {
    try {
      const userRole = req.user.role;
      const userId = req.user.id;
      const weekOffset = parseInt(req.query.week) || 0;
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const now = new Date();
      const currentDay = now.getDay();
      const daysToMonday = currentDay === 0 ? 6 : currentDay - 1;
      const startDate = new Date(now);
      startDate.setDate(now.getDate() - daysToMonday + (weekOffset * 7));
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);

      let query = '';
      let params = [];

      if (userRole === 'admin') {
        query = `SELECT DAYOFWEEK(created_at) as day_num, DAYNAME(created_at) as day, COUNT(*) as count 
                FROM tickets 
                WHERE created_at >= ? AND created_at <= ? 
                GROUP BY day_num, day 
                ORDER BY day_num`;
        params = [startDate, endDate];
      } else if (userRole === 'agent') {
        query = `SELECT DAYOFWEEK(created_at) as day_num, DAYNAME(created_at) as day, COUNT(*) as count 
                FROM tickets 
                WHERE assigned_agent_id = ? AND created_at >= ? AND created_at <= ? 
                GROUP BY day_num, day 
                ORDER BY day_num`;
        params = [userId, startDate, endDate];
      } else {
        query = `SELECT DAYOFWEEK(created_at) as day_num, DAYNAME(created_at) as day, COUNT(*) as count 
                FROM tickets 
                WHERE customer_id = ? AND created_at >= ? AND created_at <= ? 
                GROUP BY day_num, day 
                ORDER BY day_num`;
        params = [userId, startDate, endDate];
      }

      const [rows] = await promisePool.query(query, params);
      const dayCountMap = {};
      rows.forEach(row => {
        let index = row.day_num - 2;
        if (index < 0) index = 6;
        dayCountMap[index] = row.count;
      });
      const weeklyData = days.map((_, index) => dayCountMap[index] || 0);
      res.json({ success: true, weeklyData, weekRange: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}` });
    } catch (error) {
      console.error('Get weekly stats error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async deleteTicket(req, res) {
    try {
      const ticketId = req.params.id;
      const userId = req.user.id;
      const userRole = req.user.role;

      await promisePool.query('DELETE FROM ticket_updates WHERE ticket_id = ?', [ticketId]);

      if (userRole === 'admin') {
        await promisePool.query('DELETE FROM tickets WHERE id = ?', [ticketId]);
      } else {
        const [result] = await promisePool.query('DELETE FROM tickets WHERE id = ? AND customer_id = ?', [ticketId, userId]);
        if (result.affectedRows === 0) {
          return res.status(403).json({ success: false, message: 'You do not have permission to delete this ticket' });
        }
      }
      res.json({ success: true, message: 'Ticket deleted successfully' });
    } catch (error) {
      console.error('Delete ticket error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async deleteAllTickets(req, res) {
    try {
      await promisePool.query('DELETE FROM ticket_updates');
      await promisePool.query('DELETE FROM tickets');
      res.json({ success: true, message: 'All tickets deleted successfully' });
    } catch (error) {
      console.error('Delete all tickets error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async updateCategory(req, res) {
    try {
      const ticketId = req.params.id;
      const { category } = req.body;

      await promisePool.query('UPDATE tickets SET category = ? WHERE id = ?', [category, ticketId]);
      res.json({ success: true, message: 'Category updated successfully' });
    } catch (error) {
      console.error('Update category error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = ticketController;