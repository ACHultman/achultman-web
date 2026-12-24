import type { IncomingMessage, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import {
    createMcpHandler,
    type McpHttpHandler,
} from '@modelcontextprotocol/server';
import { getBaseUrl } from '../../utils/baseUrl';
import { MCP_PATH } from './catalog';
import { createSiteMcpServer } from './server';
import type { Writing } from './writing';

// Tool arguments are a slug or a short query. Anything larger is not a client.
export const MAX_MCP_BODY_BYTES = 64 * 1024;

// The endpoint reads no cookies or credentials and serves only public data,
// so any origin may call it. Browser-based MCP clients need these headers.
const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Max-Age': '86400',
};

export function createSiteMcpHandler(writing: Writing): McpHttpHandler {
    return createMcpHandler(() => createSiteMcpServer(writing), {
        // Stateless for both protocol eras: 2026-07-28 requests and the
        // 2025 initialize handshake are each served by a fresh instance.
        legacy: 'stateless',
        maxRequestBodySize: MAX_MCP_BODY_BYTES,
        // No list ever changes, and a serverless function should not hold a
        // stream open waiting for one.
        maxSubscriptions: 0,
        onerror: (error) => console.error('MCP handler error:', error.message),
    });
}

/** Serve one Pages Router API request through the web-standard MCP handler. */
export async function serveMcp(
    handler: McpHttpHandler,
    req: IncomingMessage,
    res: ServerResponse
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    for (const [name, value] of Object.entries(CORS_HEADERS))
        res.setHeader(name, value);

    const method = req.method ?? 'GET';
    if (method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
    }
    const accept = String(req.headers.accept ?? '');
    if (
        (method === 'GET' || method === 'HEAD') &&
        accept.includes('text/html') &&
        !accept.includes('text/event-stream')
    ) {
        // A person opened the endpoint in a browser. Send them to the explanation.
        res.statusCode = 307;
        res.setHeader('Location', '/mcp');
        res.end();
        return;
    }

    const headers = new Headers();
    for (const [name, value] of Object.entries(req.headers)) {
        if (value === undefined || name.startsWith(':')) continue;
        headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
    const abort = new AbortController();
    res.on('close', () => abort.abort());
    const hasBody = method !== 'GET' && method !== 'HEAD';
    // The canonical URL, not the Host header: nothing here depends on the caller's claim.
    const request = new Request(`${getBaseUrl()}${MCP_PATH}`, {
        method,
        headers,
        signal: abort.signal,
        ...(hasBody
            ? {
                  body: Readable.toWeb(req) as ReadableStream<Uint8Array>,
                  duplex: 'half',
              }
            : {}),
    } as RequestInit);

    const response = await handler.fetch(request);
    res.statusCode = response.status;
    response.headers.forEach((value, name) => {
        // Node manages the connection; HTTP/2 rejects this header outright.
        if (name !== 'connection') res.setHeader(name, value);
    });
    if (!response.body) {
        res.end();
        return;
    }
    try {
        for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>)
            res.write(chunk);
    } catch {
        // The client went away mid-stream; there is nobody left to tell.
    }
    res.end();
}
