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
                        ? 'These are the books I’d pull off the shelf if you asked what was worth reading about software and making things.'
                        : 'I save the articles and tools I know I’ll want to find again. This is that pile, with a little order to it.'}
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
