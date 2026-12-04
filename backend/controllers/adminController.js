const supabase = require('../config/supabase');

const validateScholarship = require(
    '../services/scholarshipValidator'
);

const manilaToday = () =>
    new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());

const isUUID = value =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        .test(value);

function handleError(res, error) {
    console.error('Admin error:', error.message);

    return res.status(500).json({
        success: false,
        message: 'Administrator request failed'
    });
}


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

const getDashboard = async (req, res) => {

    const startTime = Date.now();

    try {

        const { data, error } = await supabase.rpc(
            'get_admin_dashboard',
            {
                p_admin: req.user.id
            }
        );

        if (error) {
            throw error;
        }

        if (!data || !data.stats) {
            throw new Error(
                'Invalid dashboard data'
            );
        }

        console.log(
            `Dashboard loaded in ${Date.now() - startTime}ms`
        );

        return res.status(200).json({
            success: true,
            ...data
        });

    } catch (error) {

        console.error(
            'Dashboard error:',
            error.message
        );

        console.error(
            `Dashboard failed after ${Date.now() - startTime}ms`
        );

        if (
            /fetch failed|timeout|network/i.test(
                error.message || ''
            )
        ) {

            return res.status(503).json({
                success: false,
                message:
                    'Database connection unavailable. Please try again.'
            });

        }

        return res.status(500).json({
            success: false,
            message: 'Unable to load dashboard statistics'
        });

    }
};


// ==========================================
// GET ALL SCHOLARSHIPS
// ==========================================

const getAllScholarships = async (req, res) => {
    try {

        const { data, error } = await supabase
            .from('scholarships')
            .select('*, eligibility_criteria(*)')
            .order('created_at', {
                ascending: false
            });

        if (error) throw error;

        return res.json({
            success: true,
            scholarships: data
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// ==========================================
// GET ONE SCHOLARSHIP
// ==========================================

const getScholarship = async (req, res) => {
    try {

        if (!isUUID(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid scholarship ID'
            });
        }

        const { data, error } = await supabase
            .from('scholarships')
            .select('*, eligibility_criteria(*)')
            .eq('id', req.params.id)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: 'Scholarship not found'
            });
        }

        return res.json({
            success: true,
            scholarship: data
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// ==========================================
// CREATE OR UPDATE SCHOLARSHIP
// ==========================================

const saveScholarship = async (req, res) => {
    try {

        const id = req.params.id || null;

        if (id && !isUUID(id)) {
            return res.status(400).json({
                message: 'Invalid scholarship ID'
            });
        }

        const result = validateScholarship(req.body);

        if (result.errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid scholarship information',
                errors: result.errors
            });
        }

        const { data, error } = await supabase.rpc(
            'save_scholarship',
            {
                p_id: id,
                p_data: result.scholarship,
                p_criteria: result.criteria,
                p_admin: req.user.id
            }
        );

        if (error) {
            if (error.message === 'Scholarship not found') {
                return res.status(404).json({
                    message: error.message
                });
            }
            throw error;
        }

        return res.status(id ? 200 : 201).json({
            success: true,
            id: data,
            message: id
                ? 'Scholarship updated successfully'
                : 'Scholarship created successfully'
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// ==========================================
// DELETE SCHOLARSHIP
// ==========================================

const deleteScholarship = async (req, res) => {
    try {

        if (!isUUID(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid scholarship ID'
            });
        }

        const { data, error } = await supabase
            .from('scholarships')
            .delete()
            .eq('id', req.params.id)
            .select('id')
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: 'Scholarship not found'
            });
        }

        return res.json({
            success: true,
            message: 'Scholarship deleted successfully'
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// ==========================================
// GET STUDENT ACCOUNTS
// ==========================================

const getUsers = async (req, res) => {
    try {

        const { data, error } = await supabase
            .from('profiles')
            .select('id, full_name, role, status, created_at')
            .eq('role', 'student')
            .order('created_at', {
                ascending: false
            });

        if (error) throw error;

        return res.json({
            success: true,
            users: data
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// ==========================================
// UPDATE ACCOUNT STATUS
// ==========================================

const updateUserStatus = async (req, res) => {
    try {

        const { status } = req.body || {};

        if (
            !isUUID(req.params.id) ||
            !['active', 'inactive'].includes(status)
        ) {
            return res.status(400).json({
                message: 'Invalid user ID or status'
            });
        }

        const { data, error } = await supabase
            .from('profiles')
            .update({ status })
            .eq('id', req.params.id)
            .eq('role', 'student')
            .select('id, full_name, status')
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: 'Student account not found'
            });
        }

        return res.json({
            success: true,
            user: data,
            message: 'Account status updated'
        });

    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = {
    getDashboard,
    getAllScholarships,
    getScholarship,
    saveScholarship,
    deleteScholarship,
    getUsers,
    updateUserStatus
};