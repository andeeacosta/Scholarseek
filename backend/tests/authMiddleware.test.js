const test = require('node:test');
const assert = require('node:assert/strict');

let authError = null;
let profile = { id: 'test-user', full_name: 'Student', role: 'student', status: 'active', avatar_url: null };
const stub = {
    auth: { getUser: async () => ({ data: { user: { id: 'test-user', email: 'student@example.com', email_confirmed_at: null } }, error: authError }) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: profile, error: null }) }) }) })
};
const modulePath = require.resolve('../config/supabase');
require.cache[modulePath] = { id: modulePath, filename: modulePath, loaded: true, exports: stub };
const authenticateUser = require('../middleware/authMiddleware');

async function authenticate(authorization = 'Bearer valid-token') {
    const req = { headers: { authorization } };
    const res = { statusCode: 200, status(value) { this.statusCode = value; return this; }, json(body) { this.body = body; return this; } };
    let passed = false;
    await authenticateUser(req, res, () => { passed = true; });
    return { req, res, passed };
}

test('valid sessions do not require email_confirmed_at', async () => {
    const result = await authenticate();
    assert.equal(result.passed, true);
    assert.equal(result.req.user.email, 'student@example.com');
});

test('inactive accounts remain blocked', async () => {
    const previous = profile;
    profile = { ...profile, status: 'inactive' };
    try {
        const result = await authenticate();
        assert.equal(result.res.statusCode, 403);
        assert.equal(result.passed, false);
    } finally { profile = previous; }
});

test('missing or invalid tokens remain blocked', async () => {
    assert.equal((await authenticate('')).res.statusCode, 401);
    authError = { name: 'AuthApiError', message: 'Invalid token', status: 401 };
    try { assert.equal((await authenticate()).res.statusCode, 401); }
    finally { authError = null; }
});

test('a rejected backend API key is a service error rather than an invalid user session', async () => {
    authError = { name: 'AuthApiError', message: 'Unregistered API key', status: 401 };
    try {
        const result = await authenticate();
        assert.equal(result.res.statusCode, 503);
        assert.equal(result.passed, false);
        assert.equal(result.res.body.message, 'Authentication service is not configured correctly');
    } finally { authError = null; }
});
