const express = require('express');

const authenticateUser = require(
    '../middleware/authMiddleware'
);

const authorizeRoles = require(
    '../middleware/roleMiddleware'
);

const {
    getCurrentUser,
    getStudentAccess,
    getAdminAccess
} = require('../controllers/authController');

const router = express.Router();

router.get(
    '/me',
    authenticateUser,
    getCurrentUser
);

router.get(
    '/student',
    authenticateUser,
    authorizeRoles('student'),
    getStudentAccess
);

router.get(
    '/admin',
    authenticateUser,
    authorizeRoles('admin'),
    getAdminAccess
);

module.exports = router;