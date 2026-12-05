const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

// These tests exercise routing and authentication without contacting Supabase.
process.env.SUPABASE_URL = 'https://example.supabase.co';
process.env.SUPABASE_SECRET_KEY = 'test-only-key';
process.env.FRONTEND_URL = 'http://localhost:5173,https://scholarseek.example/';

const app = require('../../api');

test('Vercel entrypoint serves API routes without starting background jobs', async (t) => {
    const server = app.listen(0, '127.0.0.1');
    t.after(() => new Promise((resolve) => server.close(resolve)));
    await once(server, 'listening');
    const baseURL = `http://127.0.0.1:${server.address().port}`;

    const health = await fetch(`${baseURL}/api/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).status, 'online');

    const profile = await fetch(`${baseURL}/api/auth/me`);
    assert.equal(profile.status, 401);
    assert.match(profile.headers.get('content-type'), /application\/json/);

    const missing = await fetch(`${baseURL}/api/not-a-route`);
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).message, 'Route not found');

    const preflight = await fetch(`${baseURL}/api/auth/me`, {
        method: 'OPTIONS',
        headers: {
            Origin: 'https://scholarseek.example',
            'Access-Control-Request-Method': 'GET',
            'Access-Control-Request-Headers': 'authorization'
        }
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('access-control-allow-origin'),
        'https://scholarseek.example');

    const denied = await fetch(`${baseURL}/api/health`, {
        headers: { Origin: 'https://unrelated.example' }
    });
    assert.equal(denied.status, 403);
    assert.equal((await denied.json()).message, 'Origin not allowed by CORS');

    const supabase = require('../config/supabase');
    const originalGetUser = supabase.auth.getUser;
    t.after(() => { supabase.auth.getUser = originalGetUser; });
    supabase.auth.getUser = async () => ({
        data: { user: null },
        error: { name: 'AuthApiError', status: 401, message: 'Unregistered API key' }
    });

    const misconfigured = await fetch(`${baseURL}/api/auth/me`, {
        headers: { Authorization: 'Bearer test-token' }
    });
    assert.equal(misconfigured.status, 503);
    assert.equal((await misconfigured.json()).message,
        'Authentication service is not configured correctly');
});
