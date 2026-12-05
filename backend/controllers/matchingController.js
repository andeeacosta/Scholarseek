const supabase = require('../config/supabase');

const {
    calculateMatch
} = require('../services/matchingService');

const {
    calculateCompleteness
} = require('../services/profileService');

const todayManila = () =>
    new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());

const scholarshipFields = `
    id,
    title,
    provider,
    description,
    benefits,
    benefit_type,
    amount,
    deadline,
    image_url,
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
`;

const statusOrder = {
    eligible: 0,
    incomplete_profile: 1,
    partial_match: 2,
    ineligible: 3,
    no_criteria: 4
};

async function loadStudentProfile(userId) {

    const { data, error } = await supabase
        .from('student_profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

    if (error) throw error;

    return data || {};
}

function handleError(res, error) {

    console.error(
        'Matching error:',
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

            ? 'Database connection unavailable. Please try again.'

            : 'Unable to calculate scholarship matches.'
    });
}


// ==========================================
// GET ALL PERSONALIZED SCHOLARSHIP MATCHES
// ==========================================

const getMatches = async (req, res) => {

    const startTime = Date.now();

    try {

        const [profile, scholarshipsResult] =
            await Promise.all([

                loadStudentProfile(req.user.id),

                supabase
                    .from('scholarships')
                    .select(scholarshipFields)
                    .eq('status', 'active')
                    .gte('deadline', todayManila())
                    .order('id', {
                        ascending: true
                    })
                    .limit(1000)

            ]);

        if (scholarshipsResult.error) {
            throw scholarshipsResult.error;
        }

        const scholarships =
            scholarshipsResult.data || [];

        const matches = scholarships.map(
            scholarship => {

                const match = calculateMatch(
                    profile,
                    scholarship
                );

                const {
                    eligibility_criteria,
                    ...details
                } = scholarship;

                return {
                    ...details,
                    ...match
                };
            }
        );

        // Prioritize eligible scholarships
        // then rank by weighted match percentage.

        matches.sort((a, b) => {

            const statusDifference =
                statusOrder[a.eligibility_status] -
                statusOrder[b.eligibility_status];

            if (statusDifference !== 0) {
                return statusDifference;
            }

            const scoreDifference =
                (b.match_percentage ?? -1) -
                (a.match_percentage ?? -1);

            if (scoreDifference !== 0) {
                return scoreDifference;
            }

            return a.deadline.localeCompare(
                b.deadline
            );
        });

        const summary = {
            total: matches.length,

            eligible: 0,

            partial_match: 0,

            ineligible: 0,

            incomplete_profile: 0,

            no_criteria: 0
        };

        for (const match of matches) {

            summary[
                match.eligibility_status
            ]++;

        }

        console.log(
            `Matching completed in ${Date.now() - startTime}ms`
        );

        return res.json({

            success: true,

            profile_completeness:
                calculateCompleteness(profile),

            summary,

            matches
        });

    } catch (error) {

        return handleError(res, error);

    }
};


// ==========================================
// GET MATCH FOR ONE SCHOLARSHIP
// ==========================================

const getSingleMatch = async (req, res) => {

    try {

        const id = req.params.id;

        const validId =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
                .test(id);

        if (!validId) {

            return res.status(400).json({
                success: false,
                message: 'Invalid scholarship ID'
            });
        }

        const [profile, scholarshipResult] =
            await Promise.all([

                loadStudentProfile(req.user.id),

                supabase
                    .from('scholarships')
                    .select(scholarshipFields)
                    .eq('id', id)
                    .eq('status', 'active')
                    .gte('deadline', todayManila())
                    .maybeSingle()

            ]);

        if (scholarshipResult.error) {
            throw scholarshipResult.error;
        }

        if (!scholarshipResult.data) {

            return res.status(404).json({
                success: false,
                message: 'Scholarship unavailable'
            });
        }

        return res.json({

            success: true,

            match: calculateMatch(
                profile,
                scholarshipResult.data
            )

        });

    } catch (error) {

        return handleError(res, error);

    }
};

module.exports = {
    getMatches,
    getSingleMatch
};