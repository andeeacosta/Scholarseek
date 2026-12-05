const supabase = require('../config/supabase');

const VALID_STATUSES = [
    'interested',
    'preparing',
    'applied',
    'accepted',
    'rejected'
];

const isUUID = value =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        .test(value);

const todayManila = () =>
    new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());

const bookmarkFields = `
    id,
    scholarship_id,
    notes,
    application_status,
    saved_at,
    scholarship:scholarships (
        id,
        title,
        provider,
        description,
        benefits,
        benefit_type,
        amount,
        deadline,
        status,
        image_url
    )
`;

function handleError(res, error) {

    console.error(
        'Bookmark error:',
        error.message
    );

    const networkError =
        /fetch failed|timeout|network/i.test(
            error.message || ''
        );

    return res.status(
        networkError ? 503 : 500
    ).json({
        success: false,
        message: networkError
            ? 'Database connection unavailable'
            : 'Unable to process bookmark request'
    });
}


// ==========================================
// READ ALL SAVED SCHOLARSHIPS
// ==========================================

const getBookmarks = async (req, res) => {

    try {

        const { data, error } = await supabase
            .from('saved_scholarships')
            .select(bookmarkFields)
            .eq('user_id', req.user.id)
            .order('saved_at', {
                ascending: false
            });

        if (error) throw error;

        return res.json({
            success: true,
            count: data.length,
            bookmarks: data
        });

    } catch (error) {

        return handleError(res, error);

    }
};


// ==========================================
// CREATE BOOKMARK
// ==========================================

const createBookmark = async (req, res) => {

    try {

        const scholarshipId =
            req.body?.scholarship_id;

        if (
            typeof scholarshipId !== 'string' ||
            !isUUID(scholarshipId)
        ) {

            return res.status(400).json({
                success: false,
                message: 'Invalid scholarship ID'
            });

        }

        // Verify scholarship availability

        const {
            data: scholarship,
            error: scholarshipError
        } = await supabase
            .from('scholarships')
            .select('id')
            .eq('id', scholarshipId)
            .eq('status', 'active')
            .gte('deadline', todayManila())
            .maybeSingle();

        if (scholarshipError) {
            throw scholarshipError;
        }

        if (!scholarship) {

            return res.status(404).json({
                success: false,
                message: 'Scholarship is unavailable'
            });

        }

        const { data, error } = await supabase
            .from('saved_scholarships')
            .insert({
                user_id: req.user.id,
                scholarship_id: scholarshipId,
                application_status: 'interested'
            })
            .select(bookmarkFields)
            .single();

        // PostgreSQL duplicate constraint

        if (error?.code === '23505') {

            return res.status(409).json({
                success: false,
                message: 'Scholarship is already saved'
            });

        }

        if (error) throw error;

        return res.status(201).json({
            success: true,
            message: 'Scholarship saved successfully',
            bookmark: data
        });

    } catch (error) {

        return handleError(res, error);

    }
};


// ==========================================
// UPDATE BOOKMARK
// ==========================================

const updateBookmark = async (req, res) => {

    try {

        const id = req.params.id;

        if (!isUUID(id)) {

            return res.status(400).json({
                success: false,
                message: 'Invalid bookmark ID'
            });

        }

        const {
            notes,
            application_status
        } = req.body || {};

        const updates = {};

        if (notes !== undefined) {

            if (
                typeof notes !== 'string' ||
                notes.length > 2000
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        'Notes must not exceed 2000 characters'
                });

            }

            updates.notes =
                notes.trim() || null;

        }

        if (application_status !== undefined) {

            if (!VALID_STATUSES.includes(
                application_status
            )) {

                return res.status(400).json({
                    success: false,
                    message: 'Invalid application status'
                });

            }

            updates.application_status =
                application_status;

        }

        if (Object.keys(updates).length === 0) {

            return res.status(400).json({
                success: false,
                message: 'No valid changes provided'
            });

        }

        const { data, error } = await supabase
            .from('saved_scholarships')
            .update(updates)
            .eq('id', id)
            .eq('user_id', req.user.id)
            .select(bookmarkFields)
            .maybeSingle();

        if (error) throw error;

        if (!data) {

            return res.status(404).json({
                success: false,
                message: 'Bookmark not found'
            });

        }

        return res.json({
            success: true,
            message: 'Saved scholarship updated',
            bookmark: data
        });

    } catch (error) {

        return handleError(res, error);

    }
};


// ==========================================
// DELETE BOOKMARK
// ==========================================

const deleteBookmark = async (req, res) => {

    try {

        const id = req.params.id;

        if (!isUUID(id)) {

            return res.status(400).json({
                success: false,
                message: 'Invalid bookmark ID'
            });

        }

        const { data, error } = await supabase
            .from('saved_scholarships')
            .delete()
            .eq('id', id)
            .eq('user_id', req.user.id)
            .select('id')
            .maybeSingle();

        if (error) throw error;

        if (!data) {

            return res.status(404).json({
                success: false,
                message: 'Bookmark not found'
            });

        }

        return res.json({
            success: true,
            message: 'Scholarship removed from saved list'
        });

    } catch (error) {

        return handleError(res, error);

    }
};

module.exports = {
    getBookmarks,
    createBookmark,
    updateBookmark,
    deleteBookmark
};