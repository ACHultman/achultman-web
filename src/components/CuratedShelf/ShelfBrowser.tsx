import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { filterShelf } from './filter';
import type { ShelfEntry } from './filter';
import styles from './Shelf.module.css';

const pageSize = 12;

export default function ShelfBrowser<T extends { id: string }>({
    kind,
    entries,
    facets,
    quickTopics = [],
    detail,
    renderCard,
}: {
    kind: 'books' | 'bookmarks';
    entries: ShelfEntry<T>[];
    facets: string[];
    quickTopics?: string[];
    detail?: ReactNode;
    renderCard: (item: T, featured: boolean) => ReactNode;
}) {
    const [query, setQuery] = useState('');
    const [facet, setFacet] = useState('');
    const [limit, setLimit] = useState(pageSize);
    const headingId = useId();
    const books = kind === 'books';
    const singular = books ? 'book' : 'bookmark';
    const active = Boolean(query.trim() || facet);
    const results = filterShelf(entries, query, facet);
    const shown = Math.min(limit, results.length);
    const pickFacet = (value: string) => {
        setFacet(value);
        setLimit(pageSize);
    };

    return (
        <section aria-labelledby={headingId}>
            <div
                className={styles.controls}
                role="search"
                aria-label={`Search and filter ${kind}`}
            >
                <div className={styles.fields}>
                    <label>
                        Search {kind}
                        <input
                            type="search"
                            value={query}
                            placeholder={
                                books
                                    ? 'Title or author'
                                    : 'Title, topic, or website'
                            }
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setLimit(pageSize);
                            }}
                        />
                    </label>
                    {(books
                        ? facets.length > 0
                        : facets.length > quickTopics.length) && (
                        <label>
                            {books ? 'Author' : 'Topic'}
                            <select
                                value={facet}
                                onChange={(event) =>
                                    pickFacet(event.target.value)
                                }
                            >
                                <option value="">
                                    {books ? 'All authors' : 'All topics'}
                                </option>
                                {facets.map((value) => (
                                    <option key={value} value={value}>
                                        {value}
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}
                </div>
                {!books && (
                    <div
                        className={styles.topics}
                        role="group"
                        aria-label="Filter bookmarks by topic"
                    >
                        <button
                            type="button"
                            aria-pressed={!facet}
                            onClick={() => pickFacet('')}
                        >
                            All
                        </button>
                        {quickTopics.map((topic) => (
                            <button
                                key={topic}
                                type="button"
                                aria-pressed={facet === topic}
                                onClick={() => pickFacet(topic)}
                            >
                                {topic}
                            </button>
                        ))}
                    </div>
                )}
                <button
                    type="button"
                    className={styles.clear}
                    aria-disabled={!active && !query}
                    onClick={() => {
                        if (!active && !query) return;
                        setQuery('');
                        pickFacet('');
                    }}
                >
                    Clear filters
                </button>
            </div>
            <div className={styles.resultsHeader}>
                <div>
                    <h2 id={headingId}>
                        {active
                            ? 'Search results'
                            : books
                              ? 'On the shelf'
                              : 'Saved links'}
                    </h2>
                    <p role="status">
                        {results.length}{' '}
                        {results.length === 1 ? singular : kind}
                        {active ? ' found' : ''}
                        {facet ? ` · ${facet}` : ''}
                        {shown < results.length ? ` · Showing ${shown}` : ''}
                    </p>
                </div>
                {detail}
            </div>
            {results.length ? (
                <ul
                    role="list"
                    className={`${styles.grid} ${books ? styles.bookGrid : styles.linkGrid}`}
                >
                    {results.slice(0, limit).map(({ item }, index) => (
                        <li key={item.id} tabIndex={-1}>
                            {renderCard(item, !active && index === 0)}
                        </li>
                    ))}
                </ul>
            ) : (
                <div className={styles.empty}>
                    <h3>
                        {entries.length
                            ? 'Nothing on this shelf matches'
                            : 'The shelf is empty for now'}
                    </h3>
                    <p>
                        {entries.length
                            ? 'Try fewer words, choose another filter, or clear your filters to start over.'
                            : `There are no ${kind} to show right now. Check back another time.`}
                    </p>
                </div>
            )}
            {shown < results.length && (
                <button
                    type="button"
                    className={styles.more}
                    onClick={(event) => {
                        const list = event.currentTarget.previousElementSibling;
                        setLimit(limit + pageSize);
                        requestAnimationFrame(() =>
                            list
                                ?.querySelector<HTMLElement>(
                                    `:scope > li:nth-child(${shown + 1})`
                                )
                                ?.focus()
                        );
                    }}
                >
                    Show more {kind}
                </button>
            )}
        </section>
    );
}
