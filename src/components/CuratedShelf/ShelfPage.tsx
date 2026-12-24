import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './Shelf.module.css';

export default function ShelfPage({
    kind,
    children,
}: {
    kind: 'books' | 'bookmarks';
    children: ReactNode;
}) {
    const books = kind === 'books';
    return (
        <div className={`page-container ${styles.page}`}>
            <header
                className={`${styles.hero} ${books ? styles.reading : styles.web}`}
            >
                <div>
                    <p className={styles.kicker}>
                        The reference desk <span aria-hidden="true">/</span>{' '}
                        {books ? '01' : '02'}
                    </p>
                    <h1>{books ? 'Books' : 'Bookmarks'}</h1>
                    <p className={styles.intro}>
                        {books
                            ? 'A shelf of favorites on software, technology, and building things.'
                            : 'Articles, tools, and corners of the internet worth finding twice.'}
                    </p>
                    <Link
                        href={books ? '/bookmarks' : '/books'}
                        className={styles.sibling}
                        prefetch={false}
                    >
                        {books ? 'Browse bookmarks' : 'Browse books'}{' '}
                        <span aria-hidden="true">→</span>
                    </Link>
                </div>
                <div className={styles.illustration} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                </div>
            </header>
            {children}
        </div>
    );
}
