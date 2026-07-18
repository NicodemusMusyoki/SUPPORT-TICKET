const { promisePool: db } = require('../config/db');

const categoryModel = {
    // Get all categories
    async getAll() {
        const [rows] = await db.query(
            'SELECT * FROM ticket_categories ORDER BY FIELD(priority, "urgent", "high", "medium", "low"), name'
        );
        return rows;
    },

    // Get category by ID
    async getById(id) {
        const [rows] = await db.query(
            'SELECT * FROM ticket_categories WHERE id = ?',
            [id]
        );
        return rows[0];
    },

    // Get category by name
    async getByName(name) {
        const [rows] = await db.query(
            'SELECT * FROM ticket_categories WHERE name = ?',
            [name]
        );
        return rows[0];
    },

    // Create new category
    async create(categoryData) {
        const { name, priority, description } = categoryData;

        const [result] = await db.query(
            'INSERT INTO ticket_categories (name, priority, description) VALUES (?, ?, ?)',
            [name, priority, description || null]
        );

        return this.getById(result.insertId);
    },

    // Update category
    async update(id, categoryData) {
        const { name, priority, description } = categoryData;

        await db.query(
            'UPDATE ticket_categories SET name = ?, priority = ?, description = ? WHERE id = ?',
            [name, priority, description || null, id]
        );

        return this.getById(id);
    },

    // Delete category
    async delete(id) {
        const [result] = await db.query(
            'DELETE FROM ticket_categories WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    },

    // Get priority for category
    async getPriorityByCategory(categoryName) {
        const [rows] = await db.query(
            'SELECT priority FROM ticket_categories WHERE name = ?',
            [categoryName]
        );
        return rows[0] ? rows[0].priority : 'medium';
    }
};

module.exports = categoryModel;