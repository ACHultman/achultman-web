const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const {
    Client,
    StreamableHTTPClientTransport,
} = require('@modelcontextprotocol/client');
const loadGraph = require('./helpers/load-graph.cjs');
const load = require('./helpers/load.cjs');

const ENDPOINT = 'https://hultman.dev/api/mcp';
const DRAFT_SECRET = 'UNPUBLISHED-DRAFT-BODY-7f3a';
const FOREIGN_SECRET = 'OTHER-DATABASE-BODY-91bc';

// A fake Notion workspace behind the real src/services/notion.ts. Its query
// ignores the Published filter on purpose: the endpoint must hold even if the
// upstream filter does not.
const richText = (plain_text) => [
    { type: 'text', plain_text, href: null, text: { content: plain_text } },
];
const notionPage = (id, title, published, parent = 'blog-source') => ({
    object: 'page',
    id,
    url: `https://app.notion.com/p/${id}`,
    created_time: '2026-01-01T00:00:00.000Z',
    last_edited_time: '2026-01-02T00:00:00.000Z',
    archived: false,
    in_trash: false,
    cover: {
        type: 'file',
        file: { url: `https://files.notion.example/signed/${id}?sig=secret` },
    },
    parent: { type: 'data_source_id', data_source_id: parent },
    properties: {
        Name: { type: 'title', title: richText(title) },
        Published: {
            type: 'date',
            date: published ? { start: published } : null,
        },
        Tags: { type: 'multi_select', multi_select: [{ name: 'Testing' }] },
        Description: {
            type: 'rich_text',
            rich_text: richText(`About ${title}`),
        },
    },
});
const paragraph = (id, text) => ({
    object: 'block',
    id,
    type: 'paragraph',
    has_children: false,
    paragraph: { rich_text: richText(text) },
});
const PUBLISHED_ID = '11111111-1111-4111-8111-111111111111';
const DRAFT_ID = '22222222-2222-4222-8222-222222222222';
const FOREIGN_ID = '33333333-3333-4333-8333-333333333333';
const pages = {
    [PUBLISHED_ID]: notionPage(PUBLISHED_ID, 'Shipping notes', '2026-03-01'),
    [DRAFT_ID]: notionPage(DRAFT_ID, 'Secret roadmap', null),
    // Published-looking, but it lives in a different data source.
    [FOREIGN_ID]: notionPage(
        FOREIGN_ID,
        'Private journal',
        '2026-02-01',
        'journal'
    ),
};
const bodies = {
    [PUBLISHED_ID]: [
        paragraph('b1', 'Published body text.'),
        {
            object: 'block',
            id: 'b2',
            type: 'image',
            has_children: false,
            image: {
                type: 'file',
                file: {
                    url: 'https://files.notion.example/signed/img?sig=secret',
                },
                caption: richText('A diagram'),
            },
        },
    ],
    [DRAFT_ID]: [paragraph('d1', DRAFT_SECRET)],
    [FOREIGN_ID]: [paragraph('f1', FOREIGN_SECRET)],
};

function notionClient({
    failing = () => false,
    calls = [],
    leaky = false,
} = {}) {
    const guard = (name) => {
        calls.push(name);
        if (failing()) throw new Error('Notion is down');
    };
    return {
        databases: {
            retrieve: async () => ({ data_sources: [{ id: 'blog-source' }] }),
        },
        dataSources: {
            query: async () => {
                guard('query');
                // Always ignores the Published filter. When leaky, it also returns
                // a page from another data source.
                return {
                    results: Object.values(pages).filter(
                        (page) =>
                            leaky ||
                            page.parent.data_source_id === 'blog-source'
                    ),
                    has_more: false,
                };
            },
        },
        pages: {
            retrieve: async ({ page_id }) => {
                guard(`page:${page_id}`);
                return pages[page_id];
            },
        },
        blocks: {
            children: {
                list: async ({ block_id }) => {
                    guard(`blocks:${block_id}`);
                    return {
                        results: bodies[block_id] ?? [],
                        next_cursor: null,
                    };
                },
            },
        },
    };
}

function setup({ notion, configured = true, settings = {} } = {}) {
    const client = notion ?? notionClient();
    const mocks = {
        '@notionhq/client': {
            Client: function () {
                return client;
            },
        },
        '../config': {
            serverConfig: {
                NODE_ENV: 'production',
                ...(configured
                    ? {
                          NOTION_API_KEY: 'test-only',
                          NOTION_DATABASE_ID_BLOG: 'db',
                      }
                    : {}),
                ...settings,
            },
        },
    };
    // One graph, so the handler and the data it is compared with share modules.
    const api = loadGraph('tests/helpers/mcp-entry.ts', mocks);
    const handler = api.createSiteMcpHandler(
        api.createWriting({
            fetchNotions: api.fetchNotions,
            fetchNotion: api.fetchNotion,
        })
    );
    return { api, handler };
}

async function connect(handler, modern) {
    const client = new Client(
        { name: 'hultman-tests', version: '1.0.0' },
        modern ? { versionNegotiation: { mode: 'auto' } } : {}
    );
    await client.connect(
        new StreamableHTTPClientTransport(new URL(ENDPOINT), {
            fetch: (url, init) => handler.fetch(new Request(url, init)),
        })
    );
    return client;
}

async function post(handler, body, headers = {}) {
    const response = await handler.fetch(
        new Request(ENDPOINT, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                accept: 'application/json, text/event-stream',
                ...headers,
            },
            body: typeof body === 'string' ? body : JSON.stringify(body),
        })
    );
    const raw = await response.text();
    // The 2025 leg frames its single reply as one SSE event.
    const data = raw.startsWith('event:')
        ? raw
              .split('\n')
              .find((line) => line.startsWith('data: '))
              .slice(6)
        : raw;
    return {
        status: response.status,
        body: data ? JSON.parse(data) : undefined,
    };
}

const textOf = (result) => result.content.map((part) => part.text).join('\n');

// Expected upstream failures are logged by the handlers under test.
const consoleError = console.error;
test.before(() => {
    console.error = () => {};
});
test.after(() => {
    console.error = consoleError;
});

for (const modern of [true, false]) {
    const era = modern ? '2026-07-28' : '2025 handshake';

    test(`${era}: a real client connects and receives the server identity and house rules`, async () => {
        const { handler, api } = setup();
        const client = await connect(handler, modern);
        assert.equal(client.getProtocolEra(), modern ? 'modern' : 'legacy');
        assert.deepEqual(client.getServerVersion(), {
            name: 'hultman-dev',
            title: 'Adam Hultman',
            version: '1.0.0',
            websiteUrl: 'https://hultman.dev/mcp',
        });
        assert.equal(client.getInstructions(), api.MCP_INSTRUCTIONS);
        assert.match(
            client.getInstructions(),
            /ninja.*He has asked us to stop/
        );
        await client.close();
    });

    test(`${era}: tools/list matches the catalog the /mcp page renders, all read-only`, async () => {
        const { handler, api } = setup();
        const client = await connect(handler, modern);
        const { tools } = await client.listTools();
        assert.deepEqual(
            tools.map(({ name }) => name).sort(),
            Object.keys(api.MCP_TOOLS).sort()
        );
        for (const tool of tools) {
            assert.equal(
                tool.description,
                api.MCP_TOOLS[tool.name].description
            );
            assert.equal(tool.title, api.MCP_TOOLS[tool.name].title);
            assert.equal(tool.annotations.readOnlyHint, true);
            assert.equal(tool.annotations.destructiveHint, false);
            assert.equal(tool.inputSchema.type, 'object');
            assert.equal(tool.outputSchema.type, 'object');
        }
        const article = tools.find(({ name }) => name === 'get_article');
        assert.equal(article.inputSchema.properties.slug.maxLength, 200);
        assert.deepEqual(article.inputSchema.required, ['slug']);
        await client.close();
    });

    test(`${era}: every tool answers with text and schema-valid structured content`, async () => {
        const { handler, api } = setup();
        const client = await connect(handler, modern);
        const call = async (name, args = {}) => {
            const result = await client.callTool({ name, arguments: args });
            assert.notEqual(result.isError, true, `${name}: ${textOf(result)}`);
            assert.ok(textOf(result).length > 20, name);
            return result;
        };

        const list = await call('list_projects');
        assert.deepEqual(
            list.structuredContent.projects.map(({ slug }) => slug),
            api.projects.map(({ slug }) => slug)
        );
        assert.equal(
            list.structuredContent.projects[0].url,
            `https://hultman.dev/work/${api.projects[0].slug}`
        );
        // The open-source list is the one /work renders: same entries, same
        // order, same words, and nothing flagged invisible.
        assert.deepEqual(
            list.structuredContent.openSource.map(({ name }) => name),
            api.visibleOpenSourceProjects.map(({ name }) => name)
        );
        assert.equal(list.structuredContent.openSource.length, 19);
        for (const [
            index,
            entry,
        ] of list.structuredContent.openSource.entries()) {
            const source = api.visibleOpenSourceProjects[index];
            assert.equal(entry.description, source.description);
            assert.equal(entry.group, source.group);
            assert.equal(entry.meta, source.meta);
            assert.equal(
                entry.repository,
                `https://github.com/ACHultman/${source.name}`
            );
            assert.equal(
                entry.url,
                `https://hultman.dev/work#open-source-${source.name.toLowerCase()}`
            );
            assert.deepEqual(
                entry.links.map(({ url }) => url),
                [source.evidence, source.site]
                    .filter(Boolean)
                    .map(({ href }) => href)
            );
            assert.ok(textOf(list).includes(source.description), source.name);
        }
        for (const group of api.openSourceGroups)
            assert.ok(textOf(list).includes(`## Open source: ${group}`), group);
        assert.ok(
            textOf(list).includes(
                'Try howunique in your browser: https://achultman.github.io/howunique/'
            )
        );
        // An open-source name is not a project slug, and the refusal says so.
        const missing = await client.callTool({
            name: 'get_project',
            arguments: { slug: 'howunique' },
        });
        assert.equal(missing.isError, true);
        assert.match(textOf(missing), /Known slugs/);

        for (const project of api.projects) {
            const one = await call('get_project', { slug: project.slug });
            assert.equal(one.structuredContent.status, project.status);
            assert.equal(
                one.structuredContent.currentState,
                project.currentState
            );
            assert.ok(textOf(one).includes(project.introduction));
        }
        const byName = await call('get_project', { slug: '  EARBUD ' });
        assert.equal(byName.structuredContent.slug, 'earbud');

        const resume = await call('get_resume');
        assert.deepEqual(
            resume.structuredContent.experience.map(
                (role) => role.organization
            ),
            ['Kopperfield', 'Assembly Digital Media']
        );
        assert.deepEqual(
            resume.structuredContent.experience[0].highlights,
            api.kopperfieldResumeHighlights
        );
        assert.equal(
            resume.structuredContent.pdfUrl,
            'https://hultman.dev/adam-hultman-resume.pdf'
        );
        assert.match(textOf(resume), /University of Victoria/);

        const all = await call('search_writing', { limit: 25 });
        assert.equal(all.structuredContent.total, api.guides.length + 1);
        const found = await call('search_writing', { query: 'shipping' });
        assert.deepEqual(found.structuredContent.results, [
            {
                kind: 'article',
                slug: 'shipping-notes',
                title: 'Shipping notes',
                description: 'About Shipping notes',
                date: '2026-03-01',
                tags: ['Testing'],
                url: 'https://hultman.dev/blog/shipping-notes',
            },
        ]);
        const guidesOnly = await call('search_writing', {
            kind: 'guide',
            query: 'mcp',
        });
        assert.equal(
            guidesOnly.structuredContent.results[0].slug,
            'mcp-servers'
        );
        const limited = await call('search_writing', { limit: 2 });
        assert.equal(limited.structuredContent.results.length, 2);
        assert.match(textOf(limited), /Showing 2 of/);
        const none = await call('search_writing', { query: 'zzzzqq' });
        assert.equal(none.structuredContent.total, 0);

        const article = await call('get_article', { slug: 'shipping-notes' });
        assert.equal(
            article.structuredContent.markdown,
            'Published body text.\n\n[Image: A diagram]'
        );
        assert.equal(article.structuredContent.truncated, false);
        const guide = await call('get_article', { slug: 'mcp-servers' });
        assert.equal(guide.structuredContent.kind, 'guide');
        assert.match(
            guide.structuredContent.markdown,
            /```bash\n# Private to you[^\n]*\nclaude mcp add --transport http/
        );

        const reach = await call('how_to_reach_adam');
        assert.equal(
            reach.structuredContent.contactForm,
            'https://hultman.dev/contact'
        );
        assert.equal(reach.structuredContent.canSendMessages, false);
        assert.deepEqual(reach.structuredContent.profiles, [
            'https://github.com/ACHultman',
            'https://www.linkedin.com/in/adam-hultman/',
        ]);
        assert.doesNotMatch(JSON.stringify(reach), /@[a-z0-9-]+\.[a-z]{2,}/i);
        await client.close();
    });

    test(`${era}: bad input comes back as a tool error the model can act on`, async () => {
        const { handler } = setup();
        const client = await connect(handler, modern);
        const fails = async (name, args, pattern) => {
            const result = await client.callTool({ name, arguments: args });
            assert.equal(result.isError, true, JSON.stringify(args));
            assert.match(textOf(result), pattern);
        };
        await fails(
            'get_project',
            { slug: 'nope' },
            /Known slugs: property-intelligence/
        );
        await fails('get_project', {}, /Input validation error/);
        await fails(
            'get_project',
            { slug: 'x'.repeat(81) },
            /Input validation error/
        );
        await fails(
            'get_article',
            { slug: '../../etc/passwd' },
            /Input validation error/
        );
        await fails(
            'get_article',
            { slug: 'a'.repeat(201) },
            /Input validation error/
        );
        await fails(
            'get_article',
            { slug: 'no-such-post' },
            /Use search_writing/
        );
        await fails(
            'get_article',
            { slug: 'mcp-servers', kind: 'article' },
            /Nothing published/
        );
        await fails('search_writing', { limit: 999 }, /Input validation error/);
        await fails(
            'search_writing',
            { query: 'q'.repeat(201) },
            /Input validation error/
        );
        await fails(
            'search_writing',
            { kind: 'tweet' },
            /Input validation error/
        );
        await fails(
            'search_writing',
            { query: Array.from({ length: 64 }, () => 'x') },
            /more than the maximum of 32 elements/
        );
        await assert.rejects(
            client.callTool({ name: 'delete_adam', arguments: {} }),
            (error) => error.code === -32602 && /not found/.test(error.message)
        );
        await client.close();
    });

    test(`${era}: the résumé resource and the fit prompt are served`, async () => {
        const { handler, api } = setup();
        const client = await connect(handler, modern);
        const { resources } = await client.listResources();
        assert.deepEqual(
            resources.map(({ uri }) => uri),
            ['hultman://resume']
        );
        // Both come from the catalog the /mcp page renders.
        assert.deepEqual(
            resources.map(({ uri, title, description, mimeType }) => ({
                uri,
                title,
                description,
                mimeType,
            })),
            Object.values(api.MCP_RESOURCES).map((resource) => ({
                ...resource,
            }))
        );
        const { contents } = await client.readResource({
            uri: 'hultman://resume',
        });
        assert.match(contents[0].text, /^# Adam Hultman/);
        await assert.rejects(client.readResource({ uri: 'hultman://drafts' }));
        const { prompts } = await client.listPrompts();
        assert.deepEqual(
            prompts.map(({ name }) => name),
            ['evaluate_fit']
        );
        assert.deepEqual(
            prompts.map(({ name }) => name),
            Object.keys(api.MCP_PROMPTS)
        );
        for (const prompt of prompts) {
            assert.equal(prompt.title, api.MCP_PROMPTS[prompt.name].title);
            assert.equal(
                prompt.description,
                api.MCP_PROMPTS[prompt.name].description
            );
        }
        const prompt = await client.getPrompt({
            name: 'evaluate_fit',
            arguments: { role: 'Staff engineer' },
        });
        assert.match(prompt.messages[0].content.text, /Role:\nStaff engineer$/);
        await assert.rejects(
            client.getPrompt({
                name: 'evaluate_fit',
                arguments: { role: 'x'.repeat(8001) },
            })
        );
        await client.close();
    });

    test(`${era}: drafts and pages outside the blog cannot be listed, searched, or read`, async () => {
        const calls = [];
        const { handler } = setup({
            notion: notionClient({ calls, leaky: true }),
        });
        const client = await connect(handler, modern);
        const seen = [];
        const call = async (name, args) => {
            const result = await client.callTool({ name, arguments: args });
            seen.push(JSON.stringify(result));
            return result;
        };
        const listing = await call('search_writing', {
            kind: 'article',
            limit: 25,
        });
        // The leaky fake lists the foreign page; its body must still be
        // refused by the service's membership check.
        assert.ok(
            !listing.structuredContent.results.some(
                ({ slug }) => slug === 'secret-roadmap'
            )
        );
        await call('search_writing', { query: 'secret roadmap' });
        await call('search_writing', { tag: 'Testing' });
        for (const slug of [
            'secret-roadmap',
            DRAFT_ID,
            DRAFT_ID.replaceAll('-', ''),
            'private-journal',
            FOREIGN_ID,
        ]) {
            for (const kind of [undefined, 'article']) {
                const result = await call('get_article', {
                    slug,
                    ...(kind && { kind }),
                });
                assert.equal(result.isError, true, slug);
            }
        }
        seen.push(
            JSON.stringify(
                await client.readResource({ uri: 'hultman://resume' })
            )
        );
        const everything = seen.join('\n');
        for (const secret of [
            DRAFT_SECRET,
            FOREIGN_SECRET,
            // The draft's title. Its slug and ID appear only where an error
            // echoes the caller's own input.
            'Secret roadmap',
            // Nothing Notion-internal crosses either: IDs, workspace URLs, signed files.
            PUBLISHED_ID,
            'app.notion.com',
            'files.notion.example',
            'sig=secret',
        ])
            assert.ok(!everything.includes(secret), secret);
        // The draft's body was never even requested from Notion.
        assert.ok(!calls.includes(`blocks:${DRAFT_ID}`));
        assert.ok(!calls.includes(`page:${DRAFT_ID}`));
        assert.ok(!calls.includes(`blocks:${FOREIGN_ID}`));
        await client.close();
    });
}

test('an article unpublished upstream stops being readable once the short cache expires', async () => {
    const mocks = {
        '@notionhq/client': { Client: function () {} },
        '../config': { serverConfig: {} },
    };
    const api = loadGraph('tests/helpers/mcp-entry.ts', mocks);
    let time = 0;
    let posts = [
        {
            id: PUBLISHED_ID,
            slug: 'a',
            title: 'A',
            description: '',
            tags: [],
            publishedDate: '2026-01-01',
        },
    ];
    let reads = 0;
    const writing = api.createWriting(
        {
            fetchNotions: async () => posts,
            fetchNotion: async () => {
                reads++;
                return { page: posts[0], blocks: { results: [] } };
            },
        },
        () => time
    );
    assert.equal((await writing.article('a')).slug, 'a');
    assert.equal((await writing.article('a')).slug, 'a');
    assert.equal(reads, 1);
    posts = [];
    time = 5 * 60 * 1000 + 1;
    assert.equal(await writing.article('a'), undefined);
    assert.deepEqual(await writing.articles(), []);
});

test('a Notion outage is reported, never papered over with fixtures or drafts', async () => {
    let down = true;
    const { handler } = setup({
        notion: notionClient({ failing: () => down }),
    });
    const client = await connect(handler, true);
    const mixed = await client.callTool({
        name: 'search_writing',
        arguments: { limit: 25 },
    });
    assert.notEqual(mixed.isError, true);
    assert.ok(
        mixed.structuredContent.results.every(({ kind }) => kind === 'guide')
    );
    assert.match(mixed.structuredContent.warning, /temporarily unavailable/);
    for (const [name, args] of [
        ['search_writing', { kind: 'article' }],
        ['get_article', { slug: 'shipping-notes' }],
        ['get_article', { slug: 'ai-assisted-development-at-kopperfield' }],
    ]) {
        const result = await client.callTool({ name, arguments: args });
        assert.equal(result.isError, true);
        assert.match(textOf(result), /temporarily unavailable/);
        assert.doesNotMatch(textOf(result), /Notion is down/);
    }
    // Local content does not depend on Notion at all.
    const guide = await client.callTool({
        name: 'get_article',
        arguments: { slug: 'mcp-servers' },
    });
    assert.notEqual(guide.isError, true);
    down = false;
    const back = await client.callTool({
        name: 'get_article',
        arguments: { slug: 'shipping-notes' },
    });
    assert.notEqual(back.isError, true);
    await client.close();

    // Production without Notion and without the explicit preview opt-in.
    const bare = setup({ configured: false });
    const other = await connect(bare.handler, true);
    const refused = await other.callTool({
        name: 'search_writing',
        arguments: { kind: 'article' },
    });
    assert.equal(refused.isError, true);
    await other.close();
});

test('protocol and transport errors use JSON-RPC codes and bounded bodies', async () => {
    const { handler } = setup();
    const init = await post(handler, {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
            protocolVersion: '2025-06-18',
            capabilities: {},
            clientInfo: { name: 'raw', version: '1' },
        },
    });
    assert.equal(init.status, 200);
    assert.equal(init.body.result.protocolVersion, '2025-06-18');
    assert.deepEqual(init.body.result.capabilities, {
        tools: { listChanged: false },
        resources: { listChanged: false },
        prompts: { listChanged: false },
    });
    const future = await post(handler, {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
            protocolVersion: '2099-01-01',
            capabilities: {},
            clientInfo: { name: 'raw', version: '1' },
        },
    });
    assert.match(future.body.result.protocolVersion, /^20\d\d-\d\d-\d\d$/);

    const notification = await post(handler, {
        jsonrpc: '2.0',
        method: 'notifications/initialized',
    });
    assert.equal(notification.status, 202);

    const unknownMethod = await post(handler, {
        jsonrpc: '2.0',
        id: 2,
        method: 'drafts/list',
    });
    assert.equal(unknownMethod.body.error.code, -32601);
    const unknownTool = await post(handler, {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'send_email', arguments: {} },
    });
    assert.equal(unknownTool.body.error.code, -32602);
    const noParams = await post(handler, {
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
    });
    assert.ok(noParams.body.error.code <= -32600);

    const malformed = await post(handler, '{"jsonrpc":');
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.error.code, -32700);
    const notRpc = await post(handler, { hello: 'world' });
    assert.equal(notRpc.status, 400);

    const oversized = await post(handler, {
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: {
            name: 'search_writing',
            arguments: { query: 'x'.repeat(70 * 1024) },
        },
    });
    assert.equal(oversized.status, 413);

    const wrongType = await handler.fetch(
        new Request(ENDPOINT, {
            method: 'POST',
            headers: { 'content-type': 'text/plain' },
            body: 'hi',
        })
    );
    assert.ok([400, 415].includes(wrongType.status), String(wrongType.status));

    for (const method of ['GET', 'DELETE']) {
        const response = await handler.fetch(
            new Request(ENDPOINT, {
                method,
                headers: { accept: 'text/event-stream' },
            })
        );
        assert.equal(response.status, 405, method);
    }

    // A change-subscription must be refused rather than held open.
    const listen = await handler.fetch(
        new Request(ENDPOINT, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                accept: 'application/json, text/event-stream',
                'mcp-protocol-version': '2026-07-28',
                'mcp-method': 'subscriptions/listen',
            },
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 6,
                method: 'subscriptions/listen',
                params: {
                    notifications: { toolsListChanged: true },
                    _meta: {
                        'io.modelcontextprotocol/protocolVersion': '2026-07-28',
                        'io.modelcontextprotocol/clientInfo': {
                            name: 'raw',
                            version: '1',
                        },
                        'io.modelcontextprotocol/clientCapabilities': {},
                    },
                },
            }),
        })
    );
    const listenBody = await Promise.race([
        listen.text(),
        new Promise((resolve) => setTimeout(() => resolve('STILL OPEN'), 1500)),
    ]);
    assert.notEqual(listenBody, 'STILL OPEN');
    assert.match(listenBody, /"error"/);
});

test('the Next.js route adapter serves real HTTP: CORS, preflight, browser redirect, and a full client session', async (t) => {
    const { api, handler } = setup();
    const server = http.createServer((req, res) => {
        api.serveMcp(handler, req, res).catch((error) => {
            res.statusCode = 500;
            res.end(String(error));
        });
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    t.after(() => server.close());
    const url = `http://127.0.0.1:${server.address().port}/api/mcp`;

    const preflight = await fetch(url, {
        method: 'OPTIONS',
        headers: {
            origin: 'https://inspector.example',
            'access-control-request-method': 'POST',
            'access-control-request-headers':
                'content-type, mcp-protocol-version',
        },
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('access-control-allow-origin'), '*');
    assert.equal(
        preflight.headers.get('access-control-allow-credentials'),
        null
    );
    // The preflight, successes, and errors all carry one set of CORS headers.
    const cors = Object.entries(api.MCP_CORS_HEADERS);
    assert.deepEqual(Object.keys(api.MCP_CORS_HEADERS).sort(), [
        'Access-Control-Allow-Headers',
        'Access-Control-Allow-Methods',
        'Access-Control-Allow-Origin',
        'Access-Control-Expose-Headers',
        'Access-Control-Max-Age',
    ]);
    const exposed = api.MCP_CORS_HEADERS['Access-Control-Expose-Headers']
        .split(', ')
        .sort();
    assert.deepEqual(exposed, [
        'Retry-After',
        'X-RateLimit-Limit',
        'X-RateLimit-Remaining',
        'X-RateLimit-Reset',
    ]);
    const carriesCors = (response, label) => {
        for (const [name, value] of cors)
            assert.equal(response.headers.get(name), value, `${label} ${name}`);
    };
    carriesCors(preflight, 'preflight');

    const browser = await fetch(url, {
        headers: { accept: 'text/html,*/*' },
        redirect: 'manual',
    });
    assert.equal(browser.status, 307);
    assert.equal(browser.headers.get('location'), '/mcp');

    const stream = await fetch(url, {
        headers: { accept: 'text/event-stream' },
    });
    assert.equal(stream.status, 405);
    assert.match(stream.headers.get('allow'), /POST/);
    carriesCors(stream, '405');

    const big = await fetch(url, {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'tools/list',
            pad: 'x'.repeat(70 * 1024),
        }),
    });
    assert.equal(big.status, 413);
    carriesCors(big, '413');
    const malformed = await fetch(url, {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            accept: 'application/json, text/event-stream',
        },
        body: '{"jsonrpc":',
    });
    assert.equal(malformed.status, 400);
    carriesCors(malformed, '400');

    for (const modern of [true, false]) {
        const responses = [];
        const client = new Client(
            { name: 'hultman-tests', version: '1.0.0' },
            modern ? { versionNegotiation: { mode: 'auto' } } : {}
        );
        await client.connect(
            new StreamableHTTPClientTransport(new URL(url), {
                fetch: async (input, init) => {
                    const response = await fetch(input, init);
                    responses.push(response);
                    return response;
                },
            })
        );
        const result = await client.callTool({
            name: 'get_article',
            arguments: { slug: 'shipping-notes' },
        });
        assert.equal(result.structuredContent.title, 'Shipping notes');
        const posts = responses.filter(({ status }) => status === 200);
        assert.ok(posts.length >= 2);
        for (const response of posts) {
            carriesCors(response, '200');
            assert.equal(response.headers.get('x-robots-tag'), 'noindex');
            assert.match(
                response.headers.get('cache-control'),
                /no-store|no-cache/
            );
            assert.equal(response.headers.get('set-cookie'), null);
            assert.equal(response.headers.get('mcp-session-id'), null);
        }
        await client.close();
    }
});

test('the proxy gives the MCP endpoint its own fail-closed rate-limit bucket', async () => {
    const calls = [];
    let status = 200;
    const { default: proxy } = load(
        'src/proxy.ts',
        {
            'next/server': {
                NextResponse: {
                    next: () => ({ status: 200, headers: new Map() }),
                    json: (body, init) => ({
                        status: init.status,
                        body,
                        headers: new Map(),
                    }),
                },
            },
            '@vercel/functions': { ipAddress: () => '203.0.113.9' },
            './lib/rate-limit': {
                checkRateLimit: async (ip, bucket) => {
                    calls.push([ip, bucket]);
                    return {
                        status,
                        headers: status === 200 ? {} : { 'Retry-After': '7' },
                    };
                },
            },
        },
        { process: { env: { VERCEL: '1' } } }
    );
    const request = (pathname, method = 'POST') => ({
        method,
        nextUrl: { pathname },
    });
    assert.equal((await proxy(request('/api/mcp'))).status, 200);
    assert.equal((await proxy(request('/api/mcp/'))).status, 200);
    assert.equal((await proxy(request('/api/v1/blog'))).status, 200);
    assert.deepEqual(calls, [
        ['203.0.113.9', 'mcp'],
        ['203.0.113.9', 'mcp'],
        ['203.0.113.9', 'read'],
    ]);
    for (const [code, message] of [
        [429, 'Too many requests'],
        [503, 'Service unavailable'],
    ]) {
        status = code;
        const blocked = await proxy(request('/api/mcp'));
        assert.equal(blocked.status, code);
        assert.equal(blocked.body.message, message);
        assert.equal(blocked.headers.get('Retry-After'), '7');
    }

    const prefixes = [];
    const { checkRateLimit } = load(
        'src/lib/rate-limit.ts',
        {
            '@upstash/redis': { Redis: class {} },
            '@upstash/ratelimit': {
                Ratelimit: class {
                    constructor(options) {
                        this.options = options;
                    }
                    static slidingWindow(tokens, window) {
                        return { tokens, window };
                    }
                    async limit() {
                        prefixes.push([
                            this.options.prefix,
                            this.options.limiter,
                        ]);
                        return {
                            success: true,
                            limit: 1,
                            remaining: 0,
                            reset: 0,
                        };
                    }
                },
            },
        },
        {
            process: {
                env: {
                    NODE_ENV: 'production',
                    UPSTASH_REDIS_REST_URL: 'https://redis.example',
                    UPSTASH_REDIS_REST_TOKEN: 'test',
                },
            },
        }
    );
    await checkRateLimit('ip', 'mcp');
    await checkRateLimit('ip');
    await checkRateLimit('ip', true);
    assert.deepEqual(prefixes, [
        ['hultman:mcp', { tokens: 240, window: '1 m' }],
        ['hultman:read', { tokens: 5, window: '10 s' }],
        ['hultman:contact', { tokens: 5, window: '10 m' }],
    ]);
    // Without Redis the endpoint is unavailable, not unlimited.
    const { checkRateLimit: unconfigured } = load(
        'src/lib/rate-limit.ts',
        {
            '@upstash/redis': { Redis: class {} },
            '@upstash/ratelimit': { Ratelimit: class {} },
        },
        { process: { env: { NODE_ENV: 'production' } } }
    );
    assert.equal((await unconfigured('ip', 'mcp')).status, 503);
});

function loadProxy(limiter) {
    const response = (status, body) => ({ status, body, headers: new Map() });
    return load(
        'src/proxy.ts',
        {
            'next/server': {
                NextResponse: {
                    next: () => response(200),
                    json: (body, init) => {
                        const made = response(init.status, body);
                        for (const [name, value] of Object.entries(
                            init.headers ?? {}
                        ))
                            made.headers.set(name, value);
                        return made;
                    },
                },
            },
            '@vercel/functions': { ipAddress: () => '203.0.113.9' },
            './lib/rate-limit': { checkRateLimit: limiter },
        },
        { process: { env: { VERCEL: '1' } } }
    ).default;
}

test('a rate-limited or unavailable MCP response carries the same CORS headers as a success and exposes Retry-After', async () => {
    const { MCP_CORS_HEADERS } = load('src/lib/mcp/cors.ts');
    let limited = { status: 200, headers: {} };
    const proxy = loadProxy(async () => limited);
    const post = (pathname) => proxy({ method: 'POST', nextUrl: { pathname } });

    for (const [status, headers] of [
        [
            429,
            {
                'X-RateLimit-Limit': '240',
                'X-RateLimit-Remaining': '0',
                'X-RateLimit-Reset': '1700000000000',
                'Retry-After': '7',
            },
        ],
        [503, { 'Retry-After': '30' }],
    ]) {
        limited = { status, headers };
        for (const pathname of ['/api/mcp', '/api/mcp/']) {
            const blocked = await post(pathname);
            assert.equal(blocked.status, status);
            for (const [name, value] of Object.entries(MCP_CORS_HEADERS))
                assert.equal(
                    blocked.headers.get(name),
                    value,
                    `${status} ${name}`
                );
            assert.equal(blocked.headers.get('Cache-Control'), 'no-store');
            // Everything the limiter sent is readable by a cross-origin script.
            const exposed = blocked.headers
                .get('Access-Control-Expose-Headers')
                .split(', ');
            for (const name of Object.keys(headers)) {
                assert.equal(blocked.headers.get(name), headers[name]);
                assert.ok(exposed.includes(name), name);
            }
        }
        // The other APIs are same-origin only and stay that way.
        const other = await post('/api/v1/blog');
        assert.equal(other.status, status);
        for (const name of Object.keys(MCP_CORS_HEADERS))
            assert.equal(other.headers.get(name), undefined, name);
    }
    assert.equal(MCP_CORS_HEADERS['Access-Control-Allow-Origin'], '*');
    assert.equal(
        MCP_CORS_HEADERS['Access-Control-Allow-Credentials'],
        undefined
    );
});

test('a CORS preflight to the MCP endpoint is not counted against the rate limit', async () => {
    const calls = [];
    const proxy = loadProxy(async (ip, bucket) => {
        calls.push(bucket);
        // Even with the bucket empty, the preflight must reach the handler.
        return { status: 429, headers: { 'Retry-After': '7' } };
    });
    const send = (method, pathname) => proxy({ method, nextUrl: { pathname } });
    assert.equal((await send('OPTIONS', '/api/mcp')).status, 200);
    assert.equal((await send('OPTIONS', '/api/mcp/')).status, 200);
    assert.deepEqual(calls, []);
    // Only the preflight is exempt, and only here.
    for (const method of ['POST', 'GET', 'HEAD', 'DELETE'])
        assert.equal((await send(method, '/api/mcp')).status, 429, method);
    assert.equal((await send('OPTIONS', '/api/v1/blog')).status, 429);
    assert.deepEqual(calls, ['mcp', 'mcp', 'mcp', 'mcp', 'read']);
});

test('the résumé the endpoint serves is the résumé the page renders', () => {
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const mocks = {
        '@components/Editorial': {
            PageIntro: (props) =>
                React.createElement(
                    'header',
                    null,
                    props.title,
                    props.children
                ),
            PageSeo: () => null,
            TextLink: (props) =>
                React.createElement('a', { href: props.href }, props.children),
        },
        'next/link': {
            __esModule: true,
            default: (props) =>
                React.createElement('a', { href: props.href }, props.children),
        },
    };
    const { default: Resume } = loadGraph('src/pages/resume.tsx', mocks);
    const { resume } = loadGraph('src/data/resume.ts');
    const html = renderToStaticMarkup(React.createElement(Resume))
        .replaceAll('&#x27;', "'")
        .replaceAll('&amp;', '&');
    for (const role of resume.experience)
        for (const line of [
            role.organization,
            role.title,
            role.dateRange,
            ...role.highlights,
        ])
            assert.ok(html.includes(line), line);
    for (const group of resume.skills)
        assert.ok(
            html.includes(
                `<strong>${group.label}:</strong> ${group.items.join(', ')}.`
            )
        );
    assert.ok(html.includes(resume.education.note));
});
