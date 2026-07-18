const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const session = require('express-session');
const path = require('path');

// Load environment variables early
dotenv.config();

// Import database connection
const { testConnection } = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const knowledgeBaseRoutes = require('./routes/knowledgeBaseRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware (for web login)
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

// Serve static files from views folder
app.use(express.static(path.join(__dirname, 'views')));

// ==================== API ROUTES ====================
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/notifications', notificationRoutes);

// ==================== HTML PAGE ROUTES ====================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

// ==================== DASHBOARD ROUTES ====================
app.get('/admin/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'admin-dashboard.html'));
});

app.get('/agent/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'agent-dashboard.html'));
});

app.get('/customer/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'customer-dashboard.html'));
});

// Redirections for clean URLs
app.get('/admin', (req, res) => res.redirect('/admin/dashboard'));
app.get('/agent', (req, res) => res.redirect('/agent/dashboard'));
app.get('/customer', (req, res) => res.redirect('/customer/dashboard'));

// Password Recovery
app.get('/forgot-password', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'forgot-password.html'));
});

app.get('/reset-password/:token', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'reset-password.html'));
});

// ==================== SERVER STARTUP ====================
const PORT = process.env.PORT || 3000;

console.log('=== DB Connection Debug ===');
console.log('DB_HOST:', process.env.DB_HOST || 'localhost');
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('===========================');

// Test database connection before starting server
testConnection().then(() => {
    app.listen(PORT, () => {
        console.log(`[OK] Server is running on port ${PORT}`);
        console.log(`[OK] Visit: http://localhost:${PORT}`);
    });
}).catch((error) => {
    console.error('[ERROR] Failed to start server:', error.message);
    process.exit(1);
});