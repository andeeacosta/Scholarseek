require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// Allow frontend requests
app.use(cors({
    origin: process.env.FRONTEND_URL ||
        'http://localhost:5173'
}));

// Read JSON request bodies
app.use(express.json());

// Limit excessive API requests
app.use('/api', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    message: {
        message: 'Too many requests. Try again later.'
    }
}));

// Home route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to ScholarSeek Backend'
    });
});

// API test route
app.get('/api', (req, res) => {
    res.json({
        success: true,
        message: 'ScholarSeek API is running'
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        application: 'ScholarSeek',
        timestamp: new Date().toISOString()
    });
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log('================================');
    console.log('ScholarSeek Backend');
    console.log(`Server running on port ${PORT}`);
    console.log(`http://localhost:${PORT}`);
    console.log('================================');
});