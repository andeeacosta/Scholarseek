const express = require('express');

const authenticateUser = require(
    '../middleware/authMiddleware'
);

const authorizeRoles = require(
    '../middleware/roleMiddleware'
);

const {
    getProfile,
    saveProfile,
    deleteProfile
} = require('../controllers/profileController');

const router = express.Router();

// All profile routes require a student account
router.use(
    authenticateUser,
    authorizeRoles('student')
);

// READ
router.get('/', getProfile);

// CREATE
router.post('/', saveProfile);

// UPDATE
router.put('/', saveProfile);

// DELETE
router.delete('/', deleteProfile);

module.exports = router;