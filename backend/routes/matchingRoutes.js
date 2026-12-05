const express = require('express');

const authenticateUser = require(
    '../middleware/authMiddleware'
);

const authorizeRoles = require(
    '../middleware/roleMiddleware'
);

const {
    getMatches,
    getSingleMatch
} = require('../controllers/matchingController');

const router = express.Router();

// Only authenticated students may access matches

router.use(
    authenticateUser,
    authorizeRoles('student')
);

// All personalized scholarship recommendations

router.get('/', getMatches);

// Matching results for a specific scholarship

router.get('/:id', getSingleMatch);

module.exports = router;