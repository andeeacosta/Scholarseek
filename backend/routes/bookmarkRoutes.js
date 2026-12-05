const express = require('express');

const authenticateUser = require(
    '../middleware/authMiddleware'
);

const authorizeRoles = require(
    '../middleware/roleMiddleware'
);

const {
    getBookmarks,
    createBookmark,
    updateBookmark,
    deleteBookmark
} = require('../controllers/bookmarkController');

const router = express.Router();

// All bookmark operations require
// an authenticated student account.

router.use(
    authenticateUser,
    authorizeRoles('student')
);

// READ
router.get('/', getBookmarks);

// CREATE
router.post('/', createBookmark);

// UPDATE
router.patch('/:id', updateBookmark);

// DELETE
router.delete('/:id', deleteBookmark);

module.exports = router;