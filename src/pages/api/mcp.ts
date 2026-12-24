import type { NextApiRequest, NextApiResponse } from 'next';
import { createSiteMcpHandler, serveMcp } from '../../lib/mcp/http';
import { createWriting } from '../../lib/mcp/writing';
import { fetchNotion, fetchNotions } from '../../services/notion';

// Model Context Protocol endpoint (Streamable HTTP, stateless, read-only).
// src/proxy.ts rate-limits it before this runs. See /mcp for what it serves.
export const config = {
    // The MCP handler reads and bounds the body itself, with JSON-RPC errors.
    api: { bodyParser: false },
    maxDuration: 30,
};

const handler = createSiteMcpHandler(
    createWriting({ fetchNotions, fetchNotion })
);

export default async function mcp(req: NextApiRequest, res: NextApiResponse) {
    try {
        await serveMcp(handler, req, res);
    } catch (error) {
        console.error('MCP request failed:', error);
        if (res.headersSent) return void res.end();
        res.status(500).json({
            jsonrpc: '2.0',
            error: { code: -32603, message: 'Internal error' },
            id: null,
        });
    }
}
