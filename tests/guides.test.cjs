const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const load = require('./helpers/load.cjs');

const { guides } = load('src/data/guides/index.ts');
const blocks = guides.flatMap((guide) =>
    guide.sections.flatMap((section) => section.blocks)
);
const code = (file) => blocks.find((block) => block.file === file).code;

test('every guide file is published with unique, well-formed content', () => {
    const files = fs
        .readdirSync('src/data/guides')
        .filter((name) => name !== 'index.ts' && name !== 'types.ts')
        .map((name) => name.replace('.ts', ''));
    assert.deepEqual(
        Array.from(guides, ({ slug }) => slug).sort(),
        files.sort()
    );
    for (const guide of guides) {
        const ids = guide.sections.map(({ id }) => id);
        assert.equal(new Set(ids).size, ids.length, guide.slug);
        assert.match(guide.updated, /^\d{4}-\d{2}-\d{2}$/);
        assert.ok(guide.description.length > 40, guide.slug);
        assert.ok(guide.sources.length > 0, guide.slug);
        for (const { href } of guide.sources)
            assert.match(href, /^(https:\/\/|\/blog\/)/);
    }
    for (const block of blocks.filter(({ type }) => type === 'table'))
        for (const row of block.rows)
            assert.equal(row.length, block.head.length, row[0]);
});

test('JSON examples in guides are valid', () => {
    const json = blocks.filter((block) => block.language === 'json');
    assert.ok(json.length >= 3);
    for (const block of json) JSON.parse(block.code);
});

test('the published hook scripts block and allow what the guide says', (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-hooks-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const git = (...args) =>
        execFileSync('git', ['-C', dir, ...args], { stdio: 'pipe' });
    git('init', '-q');
    fs.mkdirSync(path.join(dir, 'app/migrations'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'app/migrations/0001.py'), '');
    git('add', 'app');
    git(
        '-c',
        'user.name=test',
        '-c',
        'user.email=test@example.com',
        'commit',
        '-qm',
        'shipped'
    );
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');

    const run = (file, input) =>
        spawnSync('bash', ['-c', code(file)], {
            cwd: dir,
            input,
            env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
        }).status;
    const protect = (name) =>
        run(
            '.claude/hooks/protect.sh',
            JSON.stringify({ tool_input: { file_path: `${dir}/${name}` } })
        );

    for (const name of ['.env', 'api/.env.local', 'app/migrations/0001.py'])
        assert.equal(protect(name), 2, name);
    for (const name of [
        '.env.example',
        'src/index.ts',
        'app/migrations/0002.py',
    ])
        assert.equal(protect(name), 0, name);
    assert.equal(run('.claude/hooks/protect.sh', 'not json'), 2);

    // The work tree has no package.json, so the check fails once it is dirty.
    const stop = (active) =>
        run('.claude/hooks/check.sh', `{"stop_hook_active":${active}}`);
    assert.equal(stop(false), 0);
    fs.writeFileSync(path.join(dir, 'change.txt'), 'x');
    assert.equal(stop(false), 2);
    assert.equal(stop(true), 0);
});
