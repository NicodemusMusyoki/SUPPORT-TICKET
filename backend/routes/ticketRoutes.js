const express = require('express');
const ticketController = require('../controllers/ticketController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const router = express.Router();

console.log('ticketController methods:', Object.keys(ticketController));

router.use(authenticateToken);

// Customer routes
router.post('/', ticketController.createTicket);
router.get('/my-tickets', ticketController.getMyTickets);

// Agent routes
router.get('/assigned', authorizeRoles('agent', 'admin'), ticketController.getAssignedTickets);

// Admin only routes
router.get('/all', authorizeRoles('admin'), ticketController.getAllTickets);
router.put('/:id/assign', authorizeRoles('admin'), ticketController.assignTicket);
router.get('/weekly-stats', ticketController.getWeeklyStats);
router.delete('/all', authorizeRoles('admin'), ticketController.deleteAllTickets);
router.put('/:id/category', authorizeRoles('admin'), ticketController.updateCategory);

// Routes with permission checks
router.get('/stats', authorizeRoles('admin', 'agent'), ticketController.getStats);
router.get('/:id', ticketController.getTicket);
router.put('/:id/status', ticketController.updateStatus);
router.post('/:id/updates', ticketController.addUpdate);
router.delete('/:id', ticketController.deleteTicket);

module.exports = router;