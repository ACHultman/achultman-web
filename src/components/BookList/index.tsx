import BookCard from './BookCard';
import type { Book } from '../../types/notion';
import ShelfBrowser from '../CuratedShelf/ShelfBrowser';
import { shelfEntry, shelfFacets } from '../CuratedShelf/filter';

export default function BookList({ books }: { books: Book[] }) {
    const entries = books.map((book) =>
        shelfEntry(
            book,
            [book.title, book.author],
            book.author ? [book.author] : []
        )
    );
    const authors = [...shelfFacets(entries).keys()].sort((a, b) =>
        a.localeCompare(b, 'en')
    );
    return (
        <ShelfBrowser
            kind="books"
            entries={entries}
            facets={authors}
            renderCard={(book, featured) => (
                <BookCard book={book} featured={featured} />
            )}
        />
    );
}
