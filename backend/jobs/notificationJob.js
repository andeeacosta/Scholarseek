const cron = require('node-cron');

const {
    generateNotifications
} = require('../services/notificationService');

let running = false;

let scheduledTask = null;


// ==========================================
// EXECUTE NOTIFICATION JOB
// ==========================================

async function runNotificationJob() {

    if (running) {

        console.log(
            '[Notifications] Previous job still running'
        );

        return;

    }

    running = true;

    const startTime = Date.now();

    console.log(
        '[Notifications] Checking scholarship opportunities...'
    );

    try {

        const result =
            await generateNotifications();

        console.log(
            '[Notifications] Deadline reminders:',
            result.deadlineReminders
        );

        console.log(
            '[Notifications] New matches:',
            result.newMatches
        );

        if (result.errors.length > 0) {

            console.error(
                '[Notifications] Errors:',
                result.errors
            );

        }

        console.log(

            `[Notifications] Completed in ` +

            `${Date.now() - startTime}ms`

        );

        return result;

    } catch (error) {

        console.error(

            '[Notifications] Job failed:',

            error.message

        );

    } finally {

        running = false;

    }
}


// ==========================================
// START HOURLY SCHEDULER
// ==========================================

function startNotificationJob() {

    if (
        process.env.NOTIFICATION_JOB_ENABLED === 'false'
    ) {

        console.log(
            '[Notifications] Scheduler disabled'
        );

        return;

    }

    if (scheduledTask) {
        return scheduledTask;
    }

    scheduledTask = cron.schedule(

        '0 * * * *',

        runNotificationJob,

        {
            timezone: 'Asia/Manila'
        }

    );

    console.log(
        '[Notifications] Hourly scheduler started'
    );

    // Also check notifications shortly
    // after the backend starts.

    setTimeout(
        runNotificationJob,
        5000
    );

    return scheduledTask;
}

module.exports = {

    startNotificationJob,

    runNotificationJob

};