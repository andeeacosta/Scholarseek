const express = require('express');

const {
    getScholarships,
    getScholarshipDetails
} = require('../controllers/scholarshipController');

const authenticateUser = require(
    '../middleware/authMiddleware'
);

const authorizeRoles = require(
    '../middleware/roleMiddleware'
);

const router = express.Router();

// Public scholarship listing
router.get('/', getScholarships);

// Protected student scholarship details
router.get(
    '/:id',
    authenticateUser,
    authorizeRoles('student'),
    getScholarshipDetails
);

module.exports = router;