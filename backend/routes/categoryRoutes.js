const express = require('express');
const categoryController = require('../controllers/categoryController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const router = express.Router();

router.use(authenticateToken);

router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategory);
router.post('/', authorizeRoles('admin'), categoryController.createCategory);
router.put('/:id', authorizeRoles('admin'), categoryController.updateCategory);
router.delete('/:id', authorizeRoles('admin'), categoryController.deleteCategory);

module.exports = router;