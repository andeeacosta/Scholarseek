const getCurrentUser = (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
};

const getStudentAccess = (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Student access granted',
        user: req.user
    });
};

const getAdminAccess = (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Administrator access granted',
        user: req.user
    });
};

module.exports = {
    getCurrentUser,
    getStudentAccess,
    getAdminAccess
};