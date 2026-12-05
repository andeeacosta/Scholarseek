require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const supabase = require('./config/supabase');
const authRoutes = require('./routes/authRoutes');
const matchingRoutes = require(
    './routes/matchingRoutes'
);
const adminRoutes = require('./routes/adminRoutes');

const scholarshipRoutes = require(
    './routes/scholarshipRoutes'
);

const profileRoutes = require(
    './routes/profileRoutes'
);

const bookmarkRoutes = require(
    './routes/bookmarkRoutes'
);

const notificationRoutes = require(
    './routes/notificationRoutes'
);

const {
    startNotificationJob
} = require('./jobs/notificationJob');

const app = express();

if (process.env.NODE_ENV === 'production') {

    app.set('trust proxy', 1);

}

const PORT = process.env.PORT || 5000;


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(helmet());

const allowedOrigins = (

    process.env.FRONTEND_URL ||
    'http://localhost:5173'

)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({

    origin: (origin, callback) => {

        // Allow server-to-server requests
        // and tools such as Postman.

        if (!origin) {

            return callback(null, true);

        }

        if (allowedOrigins.includes(origin)) {

            return callback(null, true);

        }

        return callback(
            new Error('Origin not allowed by CORS')
        );

    },

    methods: [

        'GET',

        'POST',

        'PUT',

        'PATCH',

        'DELETE',

        'OPTIONS'

    ],

    allowedHeaders: [

        'Content-Type',

        'Authorization'

    ]

}));

app.use(express.json());

app.use('/api', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    message: {
        message: 'Too many requests. Try again later.'
    }
}));


// ==========================================
// BASIC ROUTES
// ==========================================

app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to ScholarSeek Backend'
    });
});

app.get('/api', (req, res) => {
    res.json({
        success: true,
        message: 'ScholarSeek API is running'
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        application: 'ScholarSeek',
        timestamp: new Date().toISOString()
    });
});


// ==========================================
// DATABASE TEST
// ==========================================

app.get('/api/test-db', async (req, res) => {

    try {

        const { data, error } = await supabase
            .from('connection_test')
            .select('message')
            .eq('id', 1)
            .single();

        if (error) {
            throw error;
        }

        res.json({
            success: true,
            message: data.message
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            success: false,
            message: 'Database connection failed'
        });

    }

});


// ==========================================
// SCHOLARSHIP ROUTES
// ==========================================

// Scholarship routes
app.use('/api/scholarships', scholarshipRoutes);

// Authentication routes
app.use('/api/auth', authRoutes);

// Student profile routes
app.use('/api/profile', profileRoutes);

app.use('/api/admin', adminRoutes);

app.use('/api/matches', matchingRoutes);

app.use('/api/bookmarks', bookmarkRoutes);

app.use('/api/notifications', notificationRoutes);

// ==========================================
// 404 ROUTE
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});


// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, '0.0.0.0', () => {

    console.log('==============================');

    console.log('ScholarSeek Backend');

    console.log(
        `Environment: ${process.env.NODE_ENV || 'development'}`
    );

    console.log(
        `Server running on port ${PORT}`
    );

    console.log('==============================');

    startNotificationJob();

});