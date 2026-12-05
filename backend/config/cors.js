function createCorsOptions(env = process.env) {
    const frontendUrls = env.FRONTEND_URL || (
        env.NODE_ENV === 'production'
            ? ''
            : 'http://localhost:5173,http://127.0.0.1:5173'
    );

    const allowedOrigins = new Set(
        frontendUrls.split(',').map(value => value.trim()).filter(Boolean)
            .map(value => new URL(value).origin)
    );

    // Allow only this project's exact deployment domains, not all of vercel.app.
    for (const name of [
        'VERCEL_URL',
        'VERCEL_PROJECT_PRODUCTION_URL',
        'VERCEL_BRANCH_URL'
    ]) {
        if (env[name]) {
            allowedOrigins.add(new URL(`https://${env[name]}`).origin);
        }
    }

    return {
        origin(origin, callback) {
            if (!origin || allowedOrigins.has(origin)) {
                return callback(null, true);
            }

            const error = new Error('Origin not allowed by CORS');
            error.code = 'CORS_ORIGIN_DENIED';
            return callback(error);
        },
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    };
}

module.exports = createCorsOptions;
