const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const loadGraph = require('./helpers/load.cjs');

function load(file, dependencies, globals = {}) {
    const testModule = { exports: {} };
    const code = ts.transpileModule(readFileSync(file, 'utf8'), {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2020,
            esModuleInterop: true,
            jsx: ts.JsxEmit.ReactJSX,
        },
    }).outputText;
    vm.runInNewContext(code, {
        module: testModule,
        exports: testModule.exports,
        console: { error() {} },
        process: { env: {} },
        ...globals,
        require: (name) => dependencies[name] ?? require(name),
    });
    return testModule.exports;
}

const fixtureDirectory = 'src/data/published-writing';
const fixtures = readdirSync(fixtureDirectory)
    .filter((file) => file.endsWith('.json'))
    .map((file) =>
        JSON.parse(readFileSync(path.join(fixtureDirectory, file), 'utf8'))
    );
const hiddenWriting = load('src/data/hiddenWriting.ts', {});
const { hiddenWritingSlugs } = hiddenWriting;
const hiddenFixtures = fixtures.filter(({ page }) =>
    hiddenWritingSlugs.includes(page.slug)
);
const keptFixtures = fixtures.filter(
    ({ page }) => !hiddenWritingSlugs.includes(page.slug)
);
const { getBaseUrl } = load('src/utils/baseUrl.ts', {});
const { escapeXml } = load('src/utils/xml.ts', {});
const { isNotionId } = load('src/utils/slug.ts', {});

// The real service, reading either the saved public fixtures (no Notion) or a
// stubbed Notion client that still reports every fixture as published.
function service({ configured = false, reads = { blocks: 0 } } = {}) {
    const pages = fixtures.map(({ page }) => ({
        object: 'page',
        id: page.id,
        slug: page.slug,
        properties: {},
        parent: { type: 'data_source_id', data_source_id: 'test-source' },
        last_edited_time: page.last_edited_time,
    }));
    return load('src/services/notion.ts', {
        '@notionhq/client': {
            Client: function () {
                return {
                    databases: {
                        retrieve: async () => ({
                            data_sources: [{ id: 'test-source' }],
                        }),
                    },
                    dataSources: {
                        query: async () => ({ results: pages }),
                    },
                    pages: {
                        retrieve: async ({ page_id }) =>
                            pages.find(
                                (page) =>
                                    page.id.replaceAll('-', '') ===
                                    page_id.replaceAll('-', '')
                            ),
                    },
                    blocks: {
                        children: {
                            list: async () => {
                                reads.blocks++;
                                return { results: [] };
                            },
                        },
                    },
                };
            },
        },
        '../config': {
            serverConfig: configured
                ? {
                      NOTION_API_KEY: 'test-only',
                      NOTION_DATABASE_ID_BLOG: 'test-db',
                  }
                : {},
        },
        '../types/notion': {},
        '../utils/notion': {
            pageIsPageObjectResponse: (value) => value.object === 'page',
            isBlockObjectResponse: (value) =>
                value.object === 'block' && !!value.type,
            getTitle: (page) => page.slug,
            getDateField: () => '2024-10-18',
            getCover: () => null,
            getRichText: (page, property) =>
                property === 'Slug' ? page.slug : '',
            getTags: () => [],
        },
        '../utils/slug': { slugify: (value) => value },
        '../utils/readingTime': { estimateReadingTime: () => 1 },
        './publishedWriting': { publishedWriting: fixtures },
        '../data/hiddenWriting': hiddenWriting,
    });
}

function xmlResponse() {
    return {
        statusCode: 200,
        headers: {},
        body: '',
        setHeader(key, value) {
            this.headers[key] = value;
        },
        write(body) {
            this.body += body;
        },
        end() {},
    };
}

test('the hidden list is the October 18–23, 2024 batch and nothing newer', () => {
    assert.equal(hiddenWritingSlugs.length, 7);
    assert.equal(new Set(hiddenWritingSlugs).size, 7);
    assert.equal(hiddenFixtures.length, 7, 'every hidden slug has a fixture');
    for (const { page } of hiddenFixtures) {
        assert.ok(
            page.publishedDate >= '2024-10-18' &&
                page.publishedDate <= '2024-10-23',
            `${page.slug} was published ${page.publishedDate}`
        );
    }
    assert.deepEqual(keptFixtures.map(({ page }) => page.slug).sort(), [
        'ai-assisted-development-at-kopperfield',
        'building-a-multi-agent-ai-team-from-solo-agent-to-coordinated-crew',
        'scaling-full-stack-applications-patterns-i-actually-use',
    ]);
    for (const { page } of keptFixtures)
        assert.ok(page.publishedDate > '2024-10-23');
});

test('hidden articles are absent from listings whether or not Notion still publishes them', async () => {
    for (const configured of [false, true]) {
        const api = service({ configured });
        for (const posts of [
            await api.fetchNotions('blog', { page_size: 100, all: true }),
            await api.fetchBlogPostsWithReadingTime({
                page_size: 100,
                all: true,
            }),
        ]) {
            assert.deepEqual(
                Array.from(posts, (post) => post.slug).sort(),
                keptFixtures.map(({ page }) => page.slug).sort()
            );
        }
    }
});

test('a hidden article cannot be read by its Notion ID, and its body is never requested', async () => {
    for (const configured of [false, true]) {
        const reads = { blocks: 0 };
        const api = service({ configured, reads });
        for (const { page } of hiddenFixtures) {
            assert.equal(await api.fetchNotion('blog', page.id), null);
            assert.equal(
                await api.fetchNotion('blog', page.id.replaceAll('-', '')),
                null
            );
        }
        assert.equal(reads.blocks, 0);
        const kept = await api.fetchNotion('blog', keptFixtures[0].page.id);
        assert.equal(kept.page.slug, keptFixtures[0].page.slug);
    }
});

test('RSS, the sitemap, and the public list API omit hidden articles and keep the rest', async () => {
    const notion = service({ configured: true });
    const outputs = [];
    for (const file of [
        'src/pages/feed.xml.tsx',
        'src/pages/sitemap.xml.tsx',
    ]) {
        const { getServerSideProps } = load(file, {
            '../services/notion': notion,
            '../utils/baseUrl': { getBaseUrl },
            '../utils/xml': { escapeXml },
            '../data/toolPages': load('src/data/toolPages.ts', {}),
            '../data/projects': load('src/data/projects.ts', {}),
            '../data/guides': loadGraph('src/data/guides/index.ts'),
        });
        const res = xmlResponse();
        await getServerSideProps({ res });
        assert.equal(res.statusCode, 200);
        outputs.push(res.body);
    }
    const { default: list } = load('src/pages/api/v1/blog.ts', {
        '../../../services/notion': notion,
    });
    const listed = {
        status() {
            return this;
        },
        json(body) {
            outputs.push(JSON.stringify(body));
        },
        setHeader() {},
    };
    await list({ method: 'GET' }, listed);
    assert.equal(outputs.length, 3);
    for (const output of outputs) {
        for (const slug of hiddenWritingSlugs)
            assert.ok(!output.includes(slug), `${slug} must not be listed`);
        for (const { page } of keptFixtures)
            assert.ok(output.includes(page.slug), `${page.slug} stays listed`);
    }
});

test('a hidden article’s URL, legacy ID link, and API record all return 404', async () => {
    const notion = service({ configured: true });
    const { getStaticProps, getStaticPaths } = load(
        'src/pages/blog/[slug].tsx',
        {
            '../../components/RenderBlocks': {},
            '../../components/BlogPostingJsonLd': {},
            '../../components/BreadcrumbJsonLd': {},
            '../../components/ArticleList': {},
            '../../components/ArticleReadingProgress': {},
            '../../components/ArticleToc': {},
            '../../components/SignatureMark': {},
            '../../components/InkRule': {},
            '../../components/Editorial': {},
            '../../components/WritingCopyButton': {},
            '../../components/WritingTags': {},
            '../../components/Writing.module.css': {},
            '../../services/notion': notion,
            '../../utils/readingTime': { estimateReadingTime: () => 1 },
            '../../utils/baseUrl': { getBaseUrl },
            '../../utils/date': {},
            '../../utils/slug': { isNotionId },
            '../../utils/relatedPosts': {
                getRelatedPosts: (_post, posts) => posts,
            },
            '../../utils/articleToc': {},
        }
    );
    const { default: record } = load('src/pages/api/v1/post/[id].ts', {
        '../../../../services/notion': notion,
        '../../../../utils/slug': { isNotionId },
    });
    const prebuilt = (await getStaticPaths()).paths.map(
        ({ params }) => params.slug
    );
    for (const { page } of hiddenFixtures) {
        assert.ok(!prebuilt.includes(page.slug));
        for (const slug of [page.slug, page.id, page.id.replaceAll('-', '')]) {
            const result = await getStaticProps({ params: { slug } });
            assert.equal(result.notFound, true, slug);
            assert.equal(result.redirect, undefined, slug);
        }
        const res = {
            setHeader() {},
            status(code) {
                this.code = code;
                return this;
            },
            json() {
                return this;
            },
        };
        await record({ method: 'GET', query: { id: page.id } }, res);
        assert.equal(res.code, 404);
    }
    const kept = await getStaticProps({
        params: { slug: keptFixtures[0].page.slug },
    });
    assert.equal(kept.notFound, undefined);
    assert.deepEqual(
        Array.from(kept.props.relatedPosts, (post) => post.slug).sort(),
        keptFixtures.map(({ page }) => page.slug).sort(),
        'related links are drawn only from visible articles'
    );
});

test('the homepage features only visible articles', () => {
    const { featuredWriting } = load('src/data/writing.ts', {});
    for (const { slug } of featuredWriting)
        assert.ok(!hiddenWritingSlugs.includes(slug), slug);
});
