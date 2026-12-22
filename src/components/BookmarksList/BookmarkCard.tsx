import { captureEvent } from '../../lib/analytics';
import type { Bookmark } from '../../types/notion';
import styles from '../CuratedShelf/Shelf.module.css';

export function bookmarkHost(link: string) {
    return URL.canParse(link)
        ? new URL(link).hostname.replace(/^www\./, '')
        : '';
}

export default function BookmarkCard({
    bookmark,
    featured,
}: {
    bookmark: Bookmark;
    featured: boolean;
}) {
    const host = bookmarkHost(bookmark.link);
    return (
        <article
            className={`${styles.card} ${styles.bookmark} ${styles.cardCopy} ${featured ? styles.featured : ''}`}
        >
            {featured && <p className={styles.kicker}>From the desk</p>}
            {host && <p className={styles.host}>{host}</p>}
            <h3>
                {bookmark.link ? (
                    <a
                        href={bookmark.link}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() =>
                            captureEvent('bookmark_clicked', {
                                bookmark_title: bookmark.title,
                                bookmark_link: bookmark.link,
                                bookmark_tags: bookmark.tags,
                            })
                        }
                    >
                        {bookmark.title} <span aria-hidden="true">↗</span>
                    </a>
                ) : (
                    bookmark.title
                )}
            </h3>
            {bookmark.description && <p>{bookmark.description}</p>}
            {bookmark.tags.length > 0 && (
                <ul className={styles.tags} role="list" aria-label="Topics">
                    {[...new Set(bookmark.tags)].map((tag) => (
                        <li key={tag}>{tag}</li>
                    ))}
                </ul>
            )}
        </article>
    );
}
