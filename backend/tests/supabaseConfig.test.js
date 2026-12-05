const test = require('node:test');
const assert = require('node:assert/strict');
const getConfig = require('../services/supabaseConfig');
const env = key => ({ SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SECRET_KEY: key });
const jwt = role => 'eyJhbGciOiJIUzI1NiJ9.' + Buffer.from(JSON.stringify({ role })).toString('base64url') + '.test-signature';

test('backend accepts modern secrets and legacy service_role keys', () => {
    assert.equal(getConfig(env('sb_secret_test')).key, 'sb_secret_test');
    assert.equal(getConfig(env(jwt('service_role'))).key, jwt('service_role'));
});

test('backend rejects publishable and anon keys before private table requests', () => {
    for (const key of ['sb_publishable_test', jwt('anon'), 'your_supabase_secret_key']) {
        assert.throws(() => getConfig(env(key)), /backend secret key/);
    }
});

test('missing configuration fails without exposing any key value', () => {
    assert.throws(() => getConfig({}), /Missing SUPABASE_URL or SUPABASE_SECRET_KEY/);
});
