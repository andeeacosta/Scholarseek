const supabase = require('../config/supabase');

const {
    calculateCompleteness,
    validateProfile
} = require('../services/profileService');

// ==========================================
// GET STUDENT PROFILE
// ==========================================

const getProfile = async (req, res) => {

    try {

        const { data, error } = await supabase
            .from('student_profiles')
            .select('*')
            .eq('user_id', req.user.id)
            .maybeSingle();

        if (error) {
            throw error;
        }

        const profile = data || {
            user_id: req.user.id
        };

        return res.status(200).json({
            success: true,

            account: {
                id: req.user.id,
                full_name: req.user.full_name,
                email: req.user.email,
                role: req.user.role
            },

            profile,

            completeness:
                calculateCompleteness(profile)
        });

    } catch (error) {

        console.error(
            'Get profile error:',
            error.message
        );

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve student profile'
        });
    }
};


// ==========================================
// CREATE OR UPDATE STUDENT PROFILE
// ==========================================

const saveProfile = async (req, res) => {

    try {

        if (!req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)) {

            return res.status(400).json({
                success: false,
                message: 'Invalid profile data'
            });
        }

        const result = validateProfile(req.body);

        if (!result.valid) {

            return res.status(400).json({
                success: false,
                message: 'Invalid profile information',
                errors: result.errors
            });
        }

        const { data, error } = await supabase
            .from('student_profiles')
            .upsert(
                {
                    user_id: req.user.id,
                    ...result.profile
                },
                {
                    onConflict: 'user_id'
                }
            )
            .select()
            .single();

        if (error) {
            throw error;
        }

        return res.status(200).json({
            success: true,
            message: 'Profile saved successfully',
            profile: data,
            completeness:
                calculateCompleteness(data)
        });

    } catch (error) {

        console.error(
            'Save profile error:',
            error.message
        );

        return res.status(500).json({
            success: false,
            message: 'Unable to save student profile'
        });
    }
};


// ==========================================
// DELETE STUDENT ELIGIBILITY PROFILE
// ==========================================

const deleteProfile = async (req, res) => {

    try {

        const { error } = await supabase
            .from('student_profiles')
            .delete()
            .eq('user_id', req.user.id);

        if (error) {
            throw error;
        }

        return res.status(200).json({
            success: true,
            message: 'Student profile cleared successfully',
            completeness: 0
        });

    } catch (error) {

        console.error(
            'Delete profile error:',
            error.message
        );

        return res.status(500).json({
            success: false,
            message: 'Unable to clear student profile'
        });
    }
};

module.exports = {
    getProfile,
    saveProfile,
    deleteProfile
};