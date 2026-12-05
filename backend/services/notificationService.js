const supabase = require('../config/supabase');

const {
    calculateMatch
} = require('./matchingService');

const PAGE_SIZE = 200;

const todayManila = () =>
    new Date().toLocaleDateString(
        'en-CA',
        { timeZone: 'Asia/Manila' }
    );


// ==========================================
// GENERATE DEADLINE REMINDERS
// ==========================================

async function generateDeadlineReminders() {

    const { data, error } = await supabase.rpc(
        'generate_deadline_reminders'
    );

    if (error) throw error;

    return Number(data || 0);
}


// ==========================================
// LOAD PAGINATED DATABASE RECORDS
// ==========================================

async function loadAll(buildQuery, orderField) {

    const records = [];

    let offset = 0;

    while (true) {

        const { data, error } = await buildQuery()

            .order(orderField, {
                ascending: true
            })

            .range(
                offset,
                offset + PAGE_SIZE - 1
            );

        if (error) throw error;

        records.push(...data);

        if (data.length < PAGE_SIZE) {
            break;
        }

        offset += PAGE_SIZE;

    }

    return records;
}


// ==========================================
// GENERATE NEW SCHOLARSHIP MATCHES
// ==========================================

async function generateNewMatchNotifications() {

    // Only assess scholarships published
    // within the previous seven days.

    const publishedSince = new Date(
        Date.now() - 7 * 24 * 60 * 60 * 1000
    ).toISOString();

    const scholarships = await loadAll(

        () => supabase
            .from('scholarships')
            .select(`
                id,
                title,
                provider,
                deadline,
                published_at,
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
            .gte('deadline', todayManila())
            .gte('published_at', publishedSince),

        'id'

    );

    // Avoid loading student profiles when
    // there are no newly published scholarships.

    if (!scholarships.length) {
        return 0;
    }

    const students = await loadAll(

        () => supabase
            .from('student_profiles')
            .select(`
                *,
                profiles!inner (
                    role,
                    status
                )
            `)
            .eq('profiles.role', 'student')
            .eq('profiles.status', 'active'),

        'user_id'

    );

    let inserted = 0;

    let batch = [];

    async function saveBatch() {

        if (!batch.length) return;

        const { data, error } = await supabase

            .from('notifications')

            .upsert(batch, {

                onConflict: 'user_id,dedup_key',

                ignoreDuplicates: true

            })

            .select('id');

        if (error) throw error;

        inserted += data.length;

        batch = [];

    }

    for (const scholarship of scholarships) {

        for (const student of students) {

            const match = calculateMatch(
                student,
                scholarship
            );

            // Do not notify partially matched
            // or unassessed students.

            if (!match.is_eligible) {
                continue;
            }

            batch.push({

                user_id: student.user_id,

                scholarship_id: scholarship.id,

                title: 'New scholarship match',

                message:

                    `"${scholarship.title}" matches ` +

                    `${match.match_percentage}% of your ` +

                    'recorded eligibility criteria. ' +

                    'Review the scholarship and confirm ' +

                    'the requirements with its provider.',

                type: 'new_match',

                dedup_key:

                    `new_match:${scholarship.id}:` +

                    scholarship.published_at

            });

            // Insert in batches instead of
            // making a request for every student.

            if (batch.length >= PAGE_SIZE) {

                await saveBatch();

            }

        }

    }

    await saveBatch();

    return inserted;
}


// ==========================================
// RUN ALL AUTOMATED NOTIFICATION TASKS
// ==========================================

async function generateNotifications() {

    const results = await Promise.allSettled([

        generateDeadlineReminders(),

        generateNewMatchNotifications()

    ]);

    const summary = {

        deadlineReminders: 0,

        newMatches: 0,

        errors: []

    };

    if (results[0].status === 'fulfilled') {

        summary.deadlineReminders =
            results[0].value;

    } else {

        summary.errors.push(
            results[0].reason?.message ||
            'Deadline reminder generation failed'
        );

    }

    if (results[1].status === 'fulfilled') {

        summary.newMatches =
            results[1].value;

    } else {

        summary.errors.push(
            results[1].reason?.message ||
            'New match generation failed'
        );

    }

    return summary;
}

module.exports = {

    generateDeadlineReminders,

    generateNewMatchNotifications,

    generateNotifications

};