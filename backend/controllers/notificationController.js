const supabase = require('../config/supabase');

const isUUID = value =>

    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

        .test(value);

function handleError(res, error) {

    console.error(

        'Notification API error:',

        error.message

    );

    return res.status(500).json({

        success: false,

        message: 'Unable to process notification request'

    });
}


// ==========================================
// GET STUDENT NOTIFICATIONS
// ==========================================

const getNotifications = async (req, res) => {

    try {

        const [listResult, countResult] =
            await Promise.all([

                supabase
                    .from('notifications')
                    .select(`
                        id,
                        scholarship_id,
                        title,
                        message,
                        type,
                        is_read,
                        created_at
                    `)
                    .eq('user_id', req.user.id)
                    .is('dismissed_at', null)
                    .order('created_at', {
                        ascending: false
                    })
                    .limit(100),

                supabase
                    .from('notifications')
                    .select('id', {
                        count: 'exact',
                        head: true
                    })
                    .eq('user_id', req.user.id)
                    .eq('is_read', false)
                    .is('dismissed_at', null)

            ]);

        if (listResult.error) {
            throw listResult.error;
        }

        if (countResult.error) {
            throw countResult.error;
        }

        return res.json({

            success: true,

            notifications: listResult.data,

            unread_count: countResult.count

        });

    } catch (error) {

        return handleError(res, error);

    }
};


// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================

const markAsRead = async (req, res) => {

    try {

        const id = req.params.id;

        if (!isUUID(id)) {

            return res.status(400).json({

                message: 'Invalid notification ID'

            });

        }

        const { data, error } = await supabase

            .from('notifications')

            .update({
                is_read: true
            })

            .eq('id', id)

            .eq('user_id', req.user.id)

            .is('dismissed_at', null)

            .select('id')

            .maybeSingle();

        if (error) throw error;

        if (!data) {

            return res.status(404).json({

                message: 'Notification not found'

            });

        }

        return res.json({

            success: true,

            message: 'Notification marked as read'

        });

    } catch (error) {

        return handleError(res, error);

    }
};


// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================

const markAllAsRead = async (req, res) => {

    try {

        const { error } = await supabase

            .from('notifications')

            .update({
                is_read: true
            })

            .eq('user_id', req.user.id)

            .eq('is_read', false)

            .is('dismissed_at', null);

        if (error) throw error;

        return res.json({

            success: true,

            message: 'All notifications marked as read'

        });

    } catch (error) {

        return handleError(res, error);

    }
};


// ==========================================
// DISMISS ONE NOTIFICATION
// ==========================================

const deleteNotification = async (req, res) => {

    try {

        const id = req.params.id;

        if (!isUUID(id)) {

            return res.status(400).json({

                message: 'Invalid notification ID'

            });

        }

        const { data, error } = await supabase

            .from('notifications')

            .update({

                dismissed_at:
                    new Date().toISOString()

            })

            .eq('id', id)

            .eq('user_id', req.user.id)

            .is('dismissed_at', null)

            .select('id')

            .maybeSingle();

        if (error) throw error;

        if (!data) {

            return res.status(404).json({

                message: 'Notification not found'

            });

        }

        return res.json({

            success: true,

            message: 'Notification removed'

        });

    } catch (error) {

        return handleError(res, error);

    }
};

module.exports = {

    getNotifications,

    markAsRead,

    markAllAsRead,

    deleteNotification

};