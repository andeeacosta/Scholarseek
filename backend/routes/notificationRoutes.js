const express = require('express');

const authenticateUser = require(
    '../middleware/authMiddleware'
);

const authorizeRoles = require(
    '../middleware/roleMiddleware'
);

const {

    getNotifications,

    markAsRead,

    markAllAsRead,

    deleteNotification

} = require(
    '../controllers/notificationController'
);

const router = express.Router();


// All notification routes require
// an authenticated student account.

router.use(

    authenticateUser,

    authorizeRoles('student')

);


// Retrieve notifications

router.get(
    '/',
    getNotifications
);


// Mark all notifications as read

router.patch(
    '/read-all',
    markAllAsRead
);


// Mark an individual notification as read

router.patch(
    '/:id/read',
    markAsRead
);


// Delete a notification from the interface

router.delete(
    '/:id',
    deleteNotification
);

module.exports = router;