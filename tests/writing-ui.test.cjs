const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load.cjs');

const { getArticleToc } = load('src/utils/articleToc.ts');
const { codeLanguageLabel, highlightCode } = load('src/utils/highlightCode.ts');

function block(id, type, parts, children) {
    return {
        id,
        type,
        [type]: {
            rich_text: parts.map((plain_text) => ({ plain_text })),
            children,
        },
    };
}

test('article outline follows rendered heading order, including heading levels and nested blocks', () => {
    const { headings, byBlockId } = getArticleToc([
        block('intro', 'heading_1', ['  Déjà vu', ' + Next.js?! ']),
        block(
            'body',
            'paragraph',
            ['Not a section'],
            [block('nested', 'heading_3', ['Nested section'])]
        ),
        block('last', 'heading_2', ['What’s next?']),
    ]);
    assert.deepEqual(
        Array.from(headings, ({ id, text, level }) => [id, text, level]),
        [
            ['deja-vu-next-js', 'Déjà vu + Next.js?!', 2],
            ['nested-section', 'Nested section', 3],
            ['what-s-next', 'What’s next?', 2],
        ]
    );
    assert.equal(byBlockId.get('nested'), headings[1]);
    assert.equal(byBlockId.has('body'), false);
});

test('outline suffixes are deterministic and cannot collide with naturally suffixed or empty titles', () => {
    const headings = [
        block('a', 'heading_2', ['Example']),
        block('b', 'heading_2', ['Example 2']),
        block('c', 'heading_2', ['Example']),
        block('d', 'heading_3', ['example!']),
        block('e', 'heading_3', ['⚡']),
        block('f', 'heading_3', []),
    ];
    const ids = () =>
        Array.from(getArticleToc(headings).headings, ({ id }) => id);
    assert.deepEqual(ids(), [
        'example',
        'example-2',
        'example-3',
        'example-4',
        'section',
        'section-2',
    ]);
    assert.deepEqual(ids(), ids());
    assert.equal(
        getArticleToc(headings).byBlockId.get('f').text,
        'Untitled section'
    );
    assert.equal(getArticleToc([]).headings.length, 0);
    assert.equal(getArticleToc([]).byBlockId.size, 0);
});

test('language labels use readable casing while unknown code stays readable', () => {
    for (const [input, expected] of [
        [' TypeScript ', 'TypeScript'],
        ['tsx', 'TSX'],
        ['javascript', 'JavaScript'],
        ['bash', 'Bash'],
        ['json', 'JSON'],
        ['python', 'Python'],
        ['sql', 'SQL'],
        ['yaml', 'YAML'],
        ['css', 'CSS'],
        ['html', 'HTML'],
        ['plain text', 'Plain text'],
        ['mermaid', 'Mermaid'],
        [' ', 'Code'],
    ])
        assert.equal(codeLanguageLabel(input), expected);

    for (const [language, source] of [
        ['css', 'body { color: red; }'],
        ['yaml', 'enabled: true'],
        ['sql', 'SELECT count(*) FROM tasks;'],
        ['python', 'def hello(): pass'],
        ['diff', '+new line'],
    ])
        assert.match(highlightCode(source, language), /class="token/);
    assert.equal(highlightCode('plain', 'constructor'), null);
    assert.equal(highlightCode('plain', 'extend'), null);
});
