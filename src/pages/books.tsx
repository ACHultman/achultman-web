import { PageSeo } from '@components/Editorial';
import BookList from '@components/BookList';
import ShelfPage from '@components/CuratedShelf/ShelfPage';
import { fetchNotions } from '../services/notion';
import type { Book } from '../types/notion';
import { localBookCovers } from '../data/bookCovers';
import { previewBooks } from '../data/shelfPreview';
import { serverConfig } from '../config';

export default function Books({ books }: { books: Book[] }) {
    return (
        <>
            <PageSeo
                title="Books"
                path="/books"
                description="Books on software, technology, and product development from Adam Hultman’s reading list."
            />
            <ShelfPage kind="books">
                <BookList books={books} />
            </ShelfPage>
        </>
    );
}

export async function getStaticProps() {
    const books =
        serverConfig.NOTION_PREVIEW_MODE &&
        !serverConfig.NOTION_API_KEY &&
        !serverConfig.NOTION_DATABASE_ID_BOOKS
            ? previewBooks
            : await fetchNotions('books', { all: true, page_size: 100 });
    return {
        props: {
            books: books.map((book) => ({
                ...book,
                cover: book.cover
                    ? (localBookCovers[book.cover] ?? book.cover)
                    : null,
            })),
        },
        revalidate: 86400,
    };
}
