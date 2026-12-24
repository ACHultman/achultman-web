// The MCP endpoint reads no cookies or credentials and serves only public
// data, so any origin may call it. Browser-based MCP clients need these
// headers on every response, including the ones src/proxy.ts sends before the
// handler runs: without them a browser reports a rate limit as a CORS failure.
// This module has no imports so the proxy can share it.
export const MCP_CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Max-Age': '86400',
    // Lets a cross-origin script read why it was refused and when to retry.
    'Access-Control-Expose-Headers':
        'Retry-After, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset',
};
