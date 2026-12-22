import type { Bookmark } from '../../types/notion';
import ShelfBrowser from '../CuratedShelf/ShelfBrowser';
import { shelfEntry, shelfFacets } from '../CuratedShelf/filter';
import BookmarkCard from './BookmarkCard';
import { bookmarkHost } from './BookmarkCard';
import styles from '../CuratedShelf/Shelf.module.css';

export default function BookmarksList({
    bookmarks,
}: {
    bookmarks: Bookmark[];
}) {
    const dateOf = (bookmark: Bookmark) =>
        Date.parse(bookmark.lastEditedTime) || 0;
    const sorted = bookmarks.toSorted((a, b) => dateOf(b) - dateOf(a));
    const entries = sorted.map((bookmark) =>
        shelfEntry(
            bookmark,
            [
                bookmark.title,
                bookmark.description,
                bookmarkHost(bookmark.link),
                ...bookmark.tags,
            ],
            bookmark.tags
        )
    );
    const counts = shelfFacets(entries);
    const topics = [...counts.keys()].sort((a, b) => a.localeCompare(b, 'en'));
    const quickTopics = [...topics]
        .sort((a, b) => counts.get(b)! - counts.get(a)!)
        .slice(0, 4);
    const updated =
        sorted[0] && dateOf(sorted[0])
            ? new Date(sorted[0].lastEditedTime)
            : null;
    return (
        <ShelfBrowser
            kind="bookmarks"
            entries={entries}
            facets={topics}
            quickTopics={quickTopics}
            detail={
                <p className={styles.updated}>
                    Last updated:{' '}
                    {updated ? (
                        <time dateTime={updated.toISOString()}>
                            {updated.toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                timeZone: 'UTC',
                            })}
                        </time>
                    ) : (
                        '—'
                    )}
                </p>
            }
            renderCard={(bookmark, featured) => (
                <BookmarkCard bookmark={bookmark} featured={featured} />
            )}
        />
    );
}
