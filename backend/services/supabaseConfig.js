function getSupabaseConfig(env) {
    const url = env.SUPABASE_URL?.trim();
    const key = env.SUPABASE_SECRET_KEY?.trim();
    if (!url || !key) {
        throw new Error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY in backend/.env');
    }

    let serviceRole = false;
    if (key.startsWith('eyJ')) {
        try {
            const payload = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8'));
            serviceRole = payload.role === 'service_role';
        } catch { /* Invalid credentials are rejected below. */ }
    }

    if (!key.startsWith('sb_secret_') && !serviceRole) {
        throw new Error(
            'SUPABASE_SECRET_KEY must be a backend secret key (sb_secret_...) or legacy service_role key. ' +
            'A publishable/anon key cannot access the private ScholarSeek tables. ' +
            'Copy the secret key from the same Supabase project into backend/.env.'
        );
    }

    return { url, key };
}

module.exports = getSupabaseConfig;
