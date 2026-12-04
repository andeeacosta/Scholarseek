const supabase = require('../config/supabase');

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

        res.status(500).json({
            success: false,
            message: 'Failed to fetch scholarships'
        });

    }
};

module.exports = {
    getScholarships
};