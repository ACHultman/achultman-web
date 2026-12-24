const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync, statSync } = require('node:fs');
const path = require('node:path');
const load = require('./helpers/load.cjs');

const { openSourceProjects, visibleOpenSourceProjects } = load(
    'src/data/openSource.ts'
);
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
        Array.from(visibleOpenSourceProjects, ({ name }) => name),
        [
            'mcp-pedant',
            'mcp-stickler',
            'careful-mcp-server',
            'receipts-mcp',
            'Blame',
            'too-loud',
            'make-the-ferry',
            'wanderlust',
            'pr-qa-copilot',
            'earbud',
            'claude-plugins',
        ]
    );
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
        // A second link stays on GitHub or on my GitHub Pages.
        if (project.evidence)
            assert.match(
                project.evidence.href,
                /^https:\/\/(github\.com|achultman\.github\.io)\//
            );
    }
});

test('open-source copy states limits instead of rounding them up', () => {
    const find = (wanted) =>
        openSourceProjects.find(({ name }) => name === wanted).description;
    assert.match(find('make-the-ferry'), /Not affiliated with BC Ferries/);
    assert.match(find('make-the-ferry'), /cannot see delays/);
    assert.match(find('earbud'), /prototype/);
    assert.match(find('too-loud'), /synthetic conformance cases/);
    assert.match(find('Blame'), /began as a shell script/);
    assert.match(find('mcp-stickler'), /is not a sandbox/);
    assert.match(find('mcp-stickler'), /the server’s own annotations/);
    assert.match(find('careful-mcp-server'), /TypeScript and stdio only/);
    assert.match(find('careful-mcp-server'), /opinionated/);
    assert.match(find('claude-plugins'), /packaging and nothing else/);
});

test('mcp-pedant links to its playground and says where the audit runs', () => {
    const pedant = openSourceProjects.find(({ name }) => name === 'mcp-pedant');
    assert.match(pedant.description, /runs the audit in your browser/);
    assert.equal(pedant.evidence.label, 'Try it in your browser');
    assert.equal(
        pedant.evidence.href,
        'https://achultman.github.io/mcp-pedant/'
    );
    const page = readFileSync('src/pages/mcp.tsx', 'utf8');
    assert.ok(page.includes('https://achultman.github.io/mcp-pedant/'));
    assert.match(page, /runs\s+the\s+audit\s+in\s+your\s+browser/);
});

test('the work page renders the visible open-source list and hides flagged entries', () => {
    const page = readFileSync('src/pages/work.tsx', 'utf8');
    assert.ok(page.includes('id="open-source"'));
    assert.ok(page.includes('href="#open-source"'));
    assert.ok(page.includes('visibleOpenSourceProjects.map'));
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
