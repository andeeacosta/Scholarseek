const supabase = require('../config/supabase');
const { isApiKeyError } = require('../services/supabaseErrors');

// Get all active, unexpired scholarships
const getScholarships = async (req, res) => {
    try {

        const today = new Intl.DateTimeFormat(
            'en-CA',
            {
                timeZone: 'Asia/Manila',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }
        ).format(new Date());

        const { data, error } = await supabase
            .from('scholarships')
            .select(`
                id,
                title,
                provider,
                description,
                benefits,
                benefit_type,
                amount,
                application_documents,
                application_link,
                image_url,
                deadline,
                status,
                eligibility_criteria (
                    id,
                    field_name,
                    operator,
                    required_value,
                    description,
                    is_required,
                    weight
                )
            `)
            .eq('status', 'active')
            .gte('deadline', today)
            .order('deadline', {
                ascending: true
            });

        if (error) {
            throw error;
        }

        res.status(200).json({
            success: true,
            count: data.length,
            scholarships: data
        });

    } catch (error) {

        console.error(
            'Scholarship error:',
            error.message
        );

        res.status(isApiKeyError(error) ? 503 : 500).json({
            success: false,
            message: isApiKeyError(error)
                ? 'Database service is not configured correctly'
                : 'Failed to fetch scholarships'
        });

    }
};

const getScholarshipDetails = async (req, res) => {
    try {

        const id = req.params.id;

        if (
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
                .test(id)
        ) {
            return res.status(400).json({
                message: 'Invalid scholarship ID'
            });
        }

        const today = new Intl.DateTimeFormat(
            'en-CA',
            {
                timeZone: 'Asia/Manila',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }
        ).format(new Date());

        const { data, error } = await supabase
            .from('scholarships')
            .select(`
                *,
                eligibility_criteria (*)
            `)
            .eq('id', id)
            .eq('status', 'active')
            .gte('deadline', today)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: 'Scholarship unavailable'
            });
        }

        // Record an authenticated student view
        const { error: viewError } = await supabase
            .from('scholarship_views')
            .insert({
                scholarship_id: id,
                user_id: req.user.id
            });

        if (viewError) {
            console.error(
                'View tracking error:',
                viewError.message
            );
        }

        return res.json({
            success: true,
            scholarship: data
        });

    } catch (error) {

        console.error(
            'Scholarship details error:',
            error.message
        );

        return res.status(500).json({
            message: 'Unable to load scholarship'
        });

    }
};

module.exports = {
    getScholarships,
    getScholarshipDetails
};
