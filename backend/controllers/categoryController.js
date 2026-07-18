const categoryModel = require('../models/categoryModel');

const categoryController = {
    async getAllCategories(req, res) {
        try {
            const categories = await categoryModel.getAll();
            res.json({ success: true, categories: categories || [] });
        } catch (error) {
            console.error('Get categories error:', error);
            res.status(500).json({ success: false, message: 'Server error', categories: [] });
        }
    },

    async getCategory(req, res) {
        try {
            const category = await categoryModel.getById(req.params.id);
            if (!category) {
                return res.status(404).json({ success: false, message: 'Category not found' });
            }
            res.json({ success: true, category });
        } catch (error) {
            console.error('Get category error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    },

    async createCategory(req, res) {
        try {
            const { name, priority, description } = req.body;
            if (!name || !priority) {
                return res.status(400).json({ success: false, message: 'Name and priority are required' });
            }
            const existing = await categoryModel.getByName(name);
            if (existing) {
                return res.status(400).json({ success: false, message: 'Category already exists' });
            }
            const category = await categoryModel.create({ name, priority, description });
            res.status(201).json({ success: true, message: 'Category created successfully', category });
        } catch (error) {
            console.error('Create category error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    },

    async updateCategory(req, res) {
        try {
            const { name, priority, description } = req.body;
            if (!name) {
                return res.status(400).json({ success: false, message: 'Name is required' });
            }
            const category = await categoryModel.update(req.params.id, { name, priority, description });
            if (!category) {
                return res.status(404).json({ success: false, message: 'Category not found' });
            }
            res.json({ success: true, message: 'Category updated successfully', category });
        } catch (error) {
            console.error('Update category error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    },

    async deleteCategory(req, res) {
        try {
            const deleted = await categoryModel.delete(req.params.id);
            if (!deleted) {
                return res.status(404).json({ success: false, message: 'Category not found' });
            }
            res.json({ success: true, message: 'Category deleted successfully' });
        } catch (error) {
            console.error('Delete category error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }
};

module.exports = categoryController;