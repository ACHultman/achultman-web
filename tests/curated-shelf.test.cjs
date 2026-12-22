const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/load.cjs');

const { filterShelf, shelfEntry, shelfFacets } = load(
    'src/components/CuratedShelf/filter.ts'
);

test('shelf search combines case-insensitive, accent-insensitive terms across fields', () => {
    const entries = [
        shelfEntry(
            'systems',
            ['Distributed Systems', 'José Ortega'],
            ['Engineering']
        ),
        shelfEntry('design', ['Design Systems', 'Jose Garcia'], ['Design']),
    ];
    assert.deepEqual(
        Array.from(
            filterShelf(entries, '  ORTEGA   SYSTEMS ').map(({ item }) => item)
        ),
        ['systems']
    );
    assert.equal(
        filterShelf(entries, 'José systems', 'Design')[0].item,
        'design'
    );
    assert.equal(filterShelf(entries, 'distributed garcia', '').length, 0);
});

test('shelf topics count items once, and empty search preserves input order', () => {
    const entries = [
        shelfEntry('first', ['First'], ['All', 'Web', 'Web']),
        shelfEntry('second', ['Second'], []),
        shelfEntry('third', ['Third'], ['Web']),
    ];
    assert.equal(shelfFacets(entries).get('Web'), 2);
    assert.equal(filterShelf(entries, '', 'All')[0].item, 'first');
    assert.deepEqual(
        Array.from(filterShelf(entries, '  ', '').map(({ item }) => item)),
        ['first', 'second', 'third']
    );
});

test('bookmark search matches hostnames with and without www', () => {
    const { bookmarkHost } = load(
        'src/components/BookmarksList/BookmarkCard.tsx',
        {
            '../../lib/analytics': {},
            '../CuratedShelf/Shelf.module.css': {},
        }
    );
    const host = bookmarkHost('https://www.a11yproject.com/checklist/');
    const entries = [shelfEntry('checklist', [host], [])];
    for (const query of ['www.a11yproject.com', 'a11yproject.com']) {
        assert.equal(filterShelf(entries, query, '')[0]?.item, 'checklist');
    }
});
