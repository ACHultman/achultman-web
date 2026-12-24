import { NextRequest, NextResponse } from 'next/server';
import { ipAddress } from '@vercel/functions';
import { MCP_CORS_HEADERS } from './lib/mcp/cors';
import { checkRateLimit } from './lib/rate-limit';

export const config = { matcher: '/api/:path*' };

export default async function proxy(request: NextRequest) {
    // Contact enforces its own limit at the SMTP boundary, even without middleware.
    const pathname = request.nextUrl.pathname.replace(/\/$/, '');
    if (pathname === '/api/v1/contact') {
        return NextResponse.next();
    }
    const isMcp = pathname === '/api/mcp';
    // A CORS preflight does no work and carries no request: the handler
    // answers it with 204 and headers. Counting it would halve a browser
    // client's allowance, and refusing it would hide the real 429 behind a
    // CORS error. The method is the only thing consulted, and every request
    // that reaches the MCP server is still counted below.
    if (isMcp && request.method === 'OPTIONS') {
        return NextResponse.next();
    }
    // Only Vercel's trusted proxy may supply the client address. Other hosts
    // share a bucket until a trusted reverse proxy is explicitly configured.
    const ip = process.env.VERCEL === '1' ? ipAddress(request) : undefined;
    const { status, headers } = await checkRateLimit(
        ip || 'unknown',
        // MCP clients make several requests per connection; see rate-limit.ts.
        isMcp ? 'mcp' : 'read'
    );
    const response =
        status === 200
            ? NextResponse.next()
            : NextResponse.json(
                  {
                      message:
                          status === 429
                              ? 'Too many requests'
                              : 'Service unavailable',
                  },
                  {
                      status,
                      headers: {
                          'Cache-Control': 'no-store',
                          // A browser client must be able to read this refusal.
                          ...(isMcp ? MCP_CORS_HEADERS : {}),
                      },
                  }
              );
    for (const [name, value] of Object.entries(headers))
        response.headers.set(name, value);
    return response;
}
