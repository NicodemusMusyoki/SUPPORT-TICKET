const express = require('express');
const authController = require('../controllers/authController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const router = express.Router();

// Public routes
router.post('/register/customer', authController.registerCustomer);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

// Protected routes
router.get('/profile', authenticateToken, authController.getProfile);
router.put('/profile', authenticateToken, authController.updateProfile);
router.get('/agents', authenticateToken, authController.getAgents);
router.put('/availability', authenticateToken, authController.updateAvailability);

// Profile picture upload
router.post('/upload-profile-picture', authenticateToken, authController.uploadProfilePicture);

// Admin only routes
router.post('/register/agent', authenticateToken, authorizeRoles('admin'), authController.registerAgent);
router.get('/admin/users', authenticateToken, authorizeRoles('admin'), authController.getAllUsers);
router.delete('/admin/users/:id', authenticateToken, authorizeRoles('admin'), authController.deleteUser);
router.put('/admin/users/:id', authenticateToken, authorizeRoles('admin'), authController.updateUser); // Fixed: uses updateUser instead of updateProfile

module.exports = router;