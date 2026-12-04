const express = require('express');

const authenticateUser = require(
    '../middleware/authMiddleware'
);

const authorizeRoles = require(
    '../middleware/roleMiddleware'
);

const {
    getDashboard,
    getAllScholarships,
    getScholarship,
    saveScholarship,
    deleteScholarship,
    getUsers,
    updateUserStatus
} = require('../controllers/adminController');

const router = express.Router();

// Every administrator route is protected
router.use(
    authenticateUser,
    authorizeRoles('admin')
);

// Dashboard
router.get('/dashboard', getDashboard);

// Scholarship CRUD
router.get('/scholarships', getAllScholarships);

router.get('/scholarships/:id', getScholarship);

router.post('/scholarships', saveScholarship);

router.put('/scholarships/:id', saveScholarship);

router.delete('/scholarships/:id', deleteScholarship);

// Student account management
router.get('/users', getUsers);

router.patch('/users/:id/status', updateUserStatus);

module.exports = router;