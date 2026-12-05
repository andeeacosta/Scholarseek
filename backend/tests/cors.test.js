const test = require('node:test');
const assert = require('node:assert/strict');
const createCorsOptions = require('../config/cors');

function checkOrigin(options, origin) {
    return new Promise((resolve, reject) => {
        options.origin(origin, (error, allowed) => {
            if (error) return reject(error);
            resolve(allowed);
        });
    });
}

test('CORS accepts comma-separated frontend URLs with trailing slashes', async () => {
    const options = createCorsOptions({
        FRONTEND_URL: 'http://localhost:5173/, https://scholarseek.example/'
    });
    assert.equal(await checkOrigin(options, 'http://localhost:5173'), true);
    assert.equal(await checkOrigin(options, 'https://scholarseek.example'), true);
    assert.equal(await checkOrigin(options, undefined), true);
    await assert.rejects(checkOrigin(options, 'https://unrelated.example'), {
        code: 'CORS_ORIGIN_DENIED'
    });
});

test('CORS accepts exact Vercel deployment domains and rejects unrelated projects', async () => {
    const options = createCorsOptions({
        NODE_ENV: 'production',
        VERCEL_URL: 'scholarseek-preview.vercel.app',
        VERCEL_PROJECT_PRODUCTION_URL: 'scholarseek.vercel.app',
        VERCEL_BRANCH_URL: 'scholarseek-main.vercel.app'
    });
    for (const host of [
        'scholarseek-preview.vercel.app',
        'scholarseek.vercel.app',
        'scholarseek-main.vercel.app'
    ]) {
        assert.equal(await checkOrigin(options, `https://${host}`), true);
    }
    for (const origin of [
        'https://unrelated.vercel.app',
        'https://scholarseek.vercel.app.evil.example',
        'http://localhost:5173',
        'null'
    ]) {
        await assert.rejects(checkOrigin(options, origin), {
            code: 'CORS_ORIGIN_DENIED'
        });
    }
});

test('local development supports localhost and the loopback IP', async () => {
    const options = createCorsOptions({ NODE_ENV: 'development' });
    assert.equal(await checkOrigin(options, 'http://localhost:5173'), true);
    assert.equal(await checkOrigin(options, 'http://127.0.0.1:5173'), true);
});
