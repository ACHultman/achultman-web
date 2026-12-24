const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ipAddress } = require('@vercel/functions');

// The rate limiter in src/proxy.ts keys on this value. It relies on the real
// helper trusting only the header Vercel's proxy sets, so a client cannot pick
// its own bucket. Run against the installed package, not a stand-in.
test("the client address comes only from Vercel's own header", () => {
    const request = (headers) =>
        new Request('https://hultman.dev/api/mcp', { headers });

    assert.equal(
        ipAddress(request({ 'x-real-ip': '203.0.113.9' })),
        '203.0.113.9'
    );
    assert.equal(ipAddress(request({})), undefined);
    for (const spoofable of [
        'x-forwarded-for',
        'forwarded',
        'x-client-ip',
        'cf-connecting-ip',
        'true-client-ip',
    ]) {
        assert.equal(
            ipAddress(request({ [spoofable]: '198.51.100.1' })),
            undefined,
            spoofable
        );
    }
});
