const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync, statSync } = require('node:fs');
const path = require('node:path');
const load = require('./helpers/load.cjs');

const {
    openSourceProjects,
    visibleOpenSourceProjects,
    openSourceGroups,
    groupedOpenSourceProjects,
    homeOpenSourceProjects,
    openSourceAnchor,
} = load('src/data/openSource.ts');
const { projects } = load('src/data/projects.ts');

function textFiles(directory) {
    return readdirSync(directory).flatMap((name) => {
        const file = path.join(directory, name);
        if (statSync(file).isDirectory()) return textFiles(file);
        return /\.(tsx?|cjs|mjs|css|json|md|txt|xml|webmanifest)$/.test(name)
            ? [file]
            : [];
    });
}

test('open-source entries link to distinct ACHultman repositories with real descriptions', () => {
    assert.deepEqual(
        Array.from(groupedOpenSourceProjects, ({ title, projects }) => [
            title,
            Array.from(projects, ({ name }) => name),
        ]),
        [
            [
                'Review and safety',
                ['mcp-pedant', 'mcp-stickler', 'careful-mcp-server'],
            ],
            [
                'Privacy and data',
                [
                    'howunique',
                    'right-of-access',
                    'noise-baseline',
                    'before-consent',
                ],
            ],
            [
                'Things for Vancouver',
                ['make-the-ferry', 'permits-nearby', 'noise-log'],
            ],
            ['Audio', ['too-loud', 'noise-kind', 'earbud']],
            [
                'The rest',
                [
                    'receipts-mcp',
                    'Blame',
                    'use-by',
                    'wanderlust',
                    'pr-qa-copilot',
                    'claude-plugins',
                ],
            ],
        ]
    );
    // The file is kept in page order, and every entry has a known group.
    assert.deepEqual(
        Array.from(visibleOpenSourceProjects, ({ name }) => name),
        Array.from(groupedOpenSourceProjects).flatMap(({ projects }) =>
            Array.from(projects, ({ name }) => name)
        )
    );
    for (const { group } of openSourceProjects)
        assert.ok(openSourceGroups.includes(group), group);
    assert.equal(
        new Set(openSourceProjects.map(({ href }) => href)).size,
        openSourceProjects.length
    );
    for (const project of openSourceProjects) {
        assert.equal(
            project.href,
            `https://github.com/ACHultman/${project.name}`
        );
        assert.ok(project.description.length > 60, project.name);
        assert.ok(!project.description.includes('—'), project.name);
        // A second link stays on GitHub, on my GitHub Pages, or on the
        // project's own site.
        for (const link of [project.evidence, project.site])
            if (link) {
                assert.match(
                    link.href,
                    /^https:\/\/(github\.com\/|achultman\.github\.io\/|wanderlust\.hultman\.dev$|pr-qa-copilot\.vercel\.app$)/
                );
                assert.ok(link.label.length > 8, project.name);
            }
    }
    // Link names are what a screen reader lists, so no two are the same.
    const labels = openSourceProjects.flatMap(({ evidence, site }) =>
        [evidence, site].flatMap((link) => (link ? [link.label] : []))
    );
    assert.equal(new Set(labels).size, labels.length);
});

test('every project with a web app links to it', () => {
    const tryIt = Object.fromEntries(
        openSourceProjects.map(({ name, evidence }) => [name, evidence?.href])
    );
    for (const name of [
        'mcp-pedant',
        'howunique',
        'right-of-access',
        'noise-baseline',
        'before-consent',
        'make-the-ferry',
        'permits-nearby',
        'noise-log',
        'too-loud',
        'noise-kind',
        'Blame',
    ])
        assert.equal(tryIt[name], `https://achultman.github.io/${name}/`);
    assert.equal(tryIt.wanderlust, 'https://wanderlust.hultman.dev');
    const qa = openSourceProjects.find(({ name }) => name === 'pr-qa-copilot');
    assert.equal(qa.site.href, 'https://pr-qa-copilot.vercel.app');
    assert.match(qa.evidence.href, /achultman-web\/pull\/131$/);
});

test('the home page shows three open-source entries that exist on /work', () => {
    assert.deepEqual(
        Array.from(homeOpenSourceProjects, ({ name }) => name),
        ['mcp-pedant', 'howunique', 'permits-nearby']
    );
    for (const { name, homeNote } of homeOpenSourceProjects) {
        assert.ok(homeNote.length > 40 && homeNote.length < 160, name);
        assert.ok(!homeNote.includes('—'), name);
    }
    assert.equal(openSourceAnchor('Blame'), 'open-source-blame');
    const home = readFileSync('src/pages/index.tsx', 'utf8');
    assert.ok(home.includes('homeOpenSourceProjects.map'));
    assert.ok(home.includes('href="/work#open-source"'));
    const work = readFileSync('src/pages/work.tsx', 'utf8');
    assert.match(work, /id=\{openSourceAnchor\(\s*project\.name\s*\)\}/);
});

test('open-source copy states limits instead of rounding them up', () => {
    const find = (wanted) =>
        openSourceProjects.find(({ name }) => name === wanted).description;
    assert.match(find('make-the-ferry'), /Not affiliated with BC Ferries/);
    assert.match(find('make-the-ferry'), /cannot see delays/);
    assert.match(find('make-the-ferry'), /which is sometimes wrong/);
    assert.match(find('make-the-ferry'), /check the sailing with BC Ferries/);
    assert.match(find('noise-kind'), /weak on construction/);
    assert.match(find('noise-kind'), /never tested it on a real phone/);
    assert.match(find('noise-kind'), /not connected to noise-log/);
    assert.match(find('earbud'), /prototype/);
    assert.match(find('too-loud'), /synthetic conformance cases/);
    assert.match(find('Blame'), /began as a shell script/);
    assert.match(find('mcp-stickler'), /is not a sandbox/);
    assert.match(find('mcp-stickler'), /the server’s own annotations/);
    assert.match(find('careful-mcp-server'), /TypeScript and stdio only/);
    assert.match(find('careful-mcp-server'), /opinionated/);
    assert.match(find('claude-plugins'), /packaging and nothing else/);
    assert.match(find('howunique'), /can be badly wrong/);
    assert.match(find('howunique'), /not a privacy guarantee/);
    assert.match(find('right-of-access'), /not legal advice/);
    assert.match(find('right-of-access'), /no lawyer has reviewed it/);
    assert.match(find('noise-baseline'), /Nobody measured a sound/);
    assert.match(find('noise-baseline'), /Not a City of Vancouver service/);
    assert.match(find('before-consent'), /mostly blocked/);
    assert.match(
        find('before-consent'),
        /of 16 home pages I tried, 8 could be audited at all and 1 gave a verified rejection/
    );
    assert.match(find('before-consent'), /only on my own imitations/);
    assert.match(find('before-consent'), /CC BY-NC-SA/);
    // The city publishes neither, so the copy must not suggest the app has them.
    assert.match(
        find('permits-nearby'),
        /does not publish applications under review or comment deadlines/
    );
    assert.match(find('permits-nearby'), /Not a City of Vancouver service/);
    assert.match(find('noise-log'), /not yet run it on a real phone/);
    assert.match(find('noise-log'), /cannot give decibels of sound pressure/);
    assert.match(find('use-by'), /never the key/);
    // Built but switched off, and it collects nothing: it stays off this page.
    assert.doesNotMatch(find('noise-log'), /crowd|map|shared/i);
});

test('mcp-pedant links to its playground and says where the audit runs', () => {
    const pedant = openSourceProjects.find(({ name }) => name === 'mcp-pedant');
    assert.match(pedant.description, /runs the audit in your browser/);
    assert.equal(pedant.evidence.label, 'Try it in your browser');
    assert.equal(
        pedant.evidence.href,
        'https://achultman.github.io/mcp-pedant/'
    );
    // e2e/mcp.desktop.spec.ts checks the rendered link on /mcp.
    const page = readFileSync('src/pages/mcp.tsx', 'utf8');
    assert.match(page, /runs\s+the\s+audit\s+in\s+your\s+browser/);
});

test('the MCP page is linked from the footer and lists the resource and prompt from the catalog', () => {
    const footer = readFileSync('src/components/Layout/Footer.tsx', 'utf8');
    assert.match(
        footer,
        /<Link href="\/mcp" prefetch=\{false\}>\s+MCP\s+<\/Link>/
    );
    const page = readFileSync('src/pages/mcp.tsx', 'utf8');
    assert.ok(page.includes('Object.values(MCP_RESOURCES).map'));
    assert.ok(page.includes('Object.entries(MCP_PROMPTS).map'));
    // The server takes both from the catalog, not from literals of its own.
    const server = readFileSync('src/lib/mcp/server.ts', 'utf8');
    assert.ok(server.includes('MCP_RESOURCES.resume'));
    assert.ok(server.includes('...MCP_PROMPTS.evaluate_fit'));
    assert.ok(!server.includes("'hultman://resume'"));
});

test('the work page renders the visible open-source list and hides flagged entries', () => {
    const page = readFileSync('src/pages/work.tsx', 'utf8');
    assert.ok(page.includes('id="open-source"'));
    assert.ok(page.includes('href="#open-source"'));
    assert.ok(page.includes('groupedOpenSourceProjects.map'));
    assert.ok(page.includes('<h3>{title}</h3>'));
    assert.ok(visibleOpenSourceProjects.every(({ visible }) => visible));
});

test('the property product is called Tenurel everywhere, with its route unchanged', () => {
    const property = projects.find(
        ({ slug }) => slug === 'property-intelligence'
    );
    assert.equal(property.name, 'Tenurel');
    const stragglers = ['src', 'e2e', 'public', 'design', 'README.md']
        .flatMap((entry) =>
            statSync(entry).isDirectory() ? textFiles(entry) : [entry]
        )
        .filter((file) =>
            /before[\s-]?offer|\bdelve\b/i.test(readFileSync(file, 'utf8'))
        );
    assert.deepEqual(stragglers, []);
});

test('homepage product notes are concrete and free of em dashes', () => {
    for (const { name, homeNote } of projects) {
        assert.ok(!/^I’m (building|making|exploring)/.test(homeNote), name);
        assert.ok(!homeNote.includes('—'), name);
    }
    const earbud = projects.find(({ slug }) => slug === 'earbud');
    assert.match(earbud.homeNote, /C\+\+\/JUCE/);
    assert.match(earbud.homeNote, /A-weighted metering/);
});
