import { test, expect } from '@playwright/test';
import { MCP_PROMPTS, MCP_RESOURCES, MCP_TOOLS } from '../src/lib/mcp/catalog';

test('the MCP page shows the endpoint, copyable configs, and every tool', async ({
    page,
}) => {
    await page.goto('/mcp');
    await expect(
        page.getByRole('heading', { level: 1, name: 'Ask an agent about me.' })
    ).toBeVisible();
    await expect(
        page.getByText(
            'claude mcp add --transport http hultman-dev https://hultman.dev/api/mcp'
        )
    ).toBeVisible();
    await expect(page.getByText('"type": "http"')).toBeVisible();
    for (const name of Object.keys(MCP_TOOLS))
        await expect(page.getByText(name, { exact: true })).toBeVisible();
    // The resource and the prompt come from the same catalog as the tools.
    for (const name of [
        ...Object.values(MCP_RESOURCES).map(({ uri }) => uri),
        ...Object.keys(MCP_PROMPTS),
    ])
        await expect(page.getByText(name, { exact: true })).toBeVisible();
    await expect(page.getByText('hultman://resume')).toBeVisible();
    await expect(page.getByText('evaluate_fit', { exact: true })).toBeVisible();
    await expect(
        page.getByRole('link', { name: 'mcp-pedant’s playground' })
    ).toHaveAttribute('href', 'https://achultman.github.io/mcp-pedant/');
    await expect(
        page.getByText('runs the audit in your browser')
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy code' })).toHaveCount(
        3
    );
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth
        )
    ).toBe(true);
});

test('the MCP page is reachable from the footer', async ({ page }) => {
    await page.goto('/');
    await page
        .getByRole('navigation', { name: 'More on this site' })
        .getByRole('link', { name: 'MCP', exact: true })
        .click();
    await expect(page).toHaveURL('/mcp');
});

test('the MCP endpoint answers JSON-RPC, or fails closed without its rate limiter', async ({
    request,
}) => {
    const response = await request.post('/api/mcp', {
        headers: { accept: 'application/json, text/event-stream' },
        data: { jsonrpc: '2.0', id: 1, method: 'tools/list' },
    });
    // Production previews have no Redis, so the proxy must refuse the request.
    expect([200, 503]).toContain(response.status());
    // Either way a browser client on another origin can read the answer.
    expect(response.headers()['access-control-allow-origin']).toBe('*');
    expect(response.headers()['access-control-expose-headers']).toContain(
        'Retry-After'
    );
    if (response.status() === 503) return;
    const body = await response.text();
    for (const name of Object.keys(MCP_TOOLS)) expect(body).toContain(name);
});
