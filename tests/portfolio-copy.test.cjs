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
        ['wanderlust', 'pr-qa-copilot', 'receipts-mcp', 'Blame']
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
        if (project.evidence)
            assert.match(project.evidence.href, /^https:\/\/github\.com\//);
    }
});

test('open-source copy does not describe unmerged or unpublished work as shipped', () => {
    const copy = openSourceProjects
        .map(({ description, meta }) => `${description} ${meta}`)
        .join(' ');
    // wanderlust's Responses API rebuild and Blame's MCP rewrite are not on
    // their default branches. Remove a term here only when that work lands.
    for (const term of ['Responses API', 'rebuilt', 'rewrite'])
        assert.ok(!copy.includes(term), term);
    const blame = openSourceProjects.find(({ name }) => name === 'Blame');
    assert.ok(!blame.description.includes('MCP'));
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
