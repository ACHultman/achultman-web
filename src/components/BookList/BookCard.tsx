import Image from 'next/image';
import type { Book } from '../../types/notion';
import styles from '../CuratedShelf/Shelf.module.css';

export default function BookCard({
    book,
    featured,
}: {
    book: Book;
    featured: boolean;
}) {
    const { title, author, link, cover } = book;
    const monogram = title
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => Array.from(word)[0])
        .join('');
    return (
        <article
            className={`${styles.card} ${styles.book} ${featured ? styles.featured : ''}`}
        >
            <div className={styles.cover} aria-hidden="true">
                <span>{monogram || 'B'}</span>
                {cover && (
                    <Image
                        src={cover}
                        alt=""
                        fill
                        unoptimized
                        loading={featured ? 'eager' : 'lazy'}
                        fetchPriority={featured ? 'high' : undefined}
                        referrerPolicy="no-referrer"
                        onError={(event) => {
                            event.currentTarget.hidden = true;
                        }}
                    />
                )}
            </div>
            <div className={styles.cardCopy}>
                {featured && <p className={styles.kicker}>From the shelf</p>}
                <h3>
                    {link ? (
                        <a href={link} target="_blank" rel="noreferrer">
                            {title} <span aria-hidden="true">↗</span>
                        </a>
                    ) : (
                        title
                    )}
                </h3>
                {author && <p>{author}</p>}
            </div>
        </article>
    );
}
