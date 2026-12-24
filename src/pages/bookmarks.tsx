import { PageSeo } from '@components/Editorial';
import BookmarksList from '@components/BookmarksList';
import ShelfPage from '@components/CuratedShelf/ShelfPage';
import { fetchNotions } from '../services/notion';
import type { Bookmark } from '../types/notion';
import { previewBookmarks } from '../data/shelfPreview';
import { serverConfig } from '../config';

export default function Bookmarks({ bookmarks }: { bookmarks: Bookmark[] }) {
    return (
        <>
            <PageSeo
                title="Bookmarks"
                path="/bookmarks"
                description="Saved articles, websites, and tools on software and technology, collected by Adam Hultman."
            />
            <ShelfPage kind="bookmarks">
                <BookmarksList bookmarks={bookmarks} />
            </ShelfPage>
        </>
    );
}

export async function getStaticProps() {
    const bookmarks =
        serverConfig.NOTION_PREVIEW_MODE &&
        !serverConfig.NOTION_API_KEY &&
        !serverConfig.NOTION_DATABASE_ID_BOOKMARKS
            ? previewBookmarks
            : await fetchNotions('bookmarks', { all: true, page_size: 100 });
    return { props: { bookmarks }, revalidate: 86400 };
}
