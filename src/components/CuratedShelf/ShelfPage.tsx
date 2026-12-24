import type { ReactNode } from 'react';
import { EditorialMasthead, TextLink } from '../Editorial';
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
            <EditorialMasthead>
                <p className="eyebrow">The reference desk</p>
                <h1>{books ? 'Books' : 'Bookmarks'}</h1>
                <p className="intro-copy">
                    {books
                        ? 'A shelf of favorites on software, technology, and building things.'
                        : 'Articles, tools, and corners of the internet worth finding twice.'}
                </p>
                <TextLink
                    className={styles.sibling}
                    href={books ? '/bookmarks' : '/books'}
                >
                    {books ? 'Browse bookmarks' : 'Browse books'}
                </TextLink>
            </EditorialMasthead>
            {children}
        </div>
    );
}
