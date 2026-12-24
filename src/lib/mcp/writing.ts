import { guides } from '../../data/guides';
import type { BlogPost, NotionPageWithBlocks } from '../../types/notion';
import { getBaseUrl } from '../../utils/baseUrl';
import { estimateReadingTime } from '../../utils/readingTime';
import { isNotionId } from '../../utils/slug';
import { guideToMarkdown, notionBlocksToMarkdown } from './markdown';

// The two Notion reads the article pages use. Injected so tests can drive the
// real service against a fake Notion client.
export interface WritingSource {
    fetchNotions: (
        db: 'blog',
        options: {
            page_size: number;
            all: boolean;
            sorts: { property: string; direction: 'descending' }[];
        }
    ) => Promise<BlogPost[]>;
    fetchNotion: (
        db: 'blog',
        id: string
    ) => Promise<NotionPageWithBlocks<'blog'> | null>;
}

export interface WritingSummary {
    kind: 'article' | 'guide';
    slug: string;
    title: string;
    description: string;
    date: string;
    tags: string[];
    url: string;
}

export interface WritingDocument extends WritingSummary {
    readingTimeMinutes: number;
    markdown: string;
    truncated: boolean;
}

export const MAX_ARTICLE_CHARACTERS = 80_000;
const CACHE_MS = 5 * 60 * 1000;
const MAX_CACHED_ARTICLES = 32;

const sameId = (left: string, right: string) =>
    left.replaceAll('-', '').toLowerCase() ===
    right.replaceAll('-', '').toLowerCase();

function bounded(markdown: string) {
    const truncated = markdown.length > MAX_ARTICLE_CHARACTERS;
    return {
        markdown: truncated
            ? markdown.slice(0, MAX_ARTICLE_CHARACTERS)
            : markdown,
        truncated,
    };
}

export function createWriting(source: WritingSource, now = Date.now) {
    const baseUrl = getBaseUrl();
    // Shorter than the pages' hourly ISR, so an unpublished article leaves
    // this endpoint before it leaves the site.
    let published: { at: number; posts: BlogPost[] } | undefined;
    const articles = new Map<string, { at: number; value: WritingDocument }>();

    const guideSummaries: WritingSummary[] = guides.map((guide) => ({
        kind: 'guide',
        slug: guide.slug,
        title: guide.title,
        description: guide.description,
        date: guide.updated,
        tags: [],
        url: `${baseUrl}/guides/${guide.slug}`,
    }));

    async function publishedPosts() {
        if (published && now() - published.at < CACHE_MS)
            return published.posts;
        const posts = await source.fetchNotions('blog', {
            page_size: 100,
            all: true,
            sorts: [{ property: 'Published', direction: 'descending' }],
        });
        // The query already filters on Published. Check again here so a
        // changed filter upstream cannot turn this endpoint into a draft reader.
        published = {
            at: now(),
            posts: posts.filter((post) => Boolean(post.publishedDate)),
        };
        return published.posts;
    }

    // Only fields the site itself shows. Notion page IDs, workspace URLs, and
    // signed cover URLs stay behind.
    const summarize = (post: BlogPost): WritingSummary => ({
        kind: 'article',
        slug: post.slug,
        title: post.title,
        description: post.description,
        date: post.publishedDate!,
        tags: post.tags,
        url: `${baseUrl}/blog/${post.slug}`,
    });

    return {
        guides: guideSummaries,

        async articles(): Promise<WritingSummary[]> {
            return (await publishedPosts()).map(summarize);
        },

        guide(slug: string): WritingDocument | undefined {
            const guide = guides.find((item) => item.slug === slug);
            const summary = guideSummaries.find((item) => item.slug === slug);
            if (!guide || !summary) return;
            const markdown = guideToMarkdown(guide, baseUrl);
            return {
                ...summary,
                readingTimeMinutes: Math.max(
                    1,
                    Math.round(markdown.split(/\s+/).length / 200)
                ),
                ...bounded(markdown),
            };
        },

        /** Resolves `undefined` for anything that is not a published article. */
        async article(slug: string): Promise<WritingDocument | undefined> {
            const cached = articles.get(slug);
            if (cached && now() - cached.at < CACHE_MS) return cached.value;
            // Membership comes from the published list, as on the article
            // page: knowing a slug or a Notion ID never reaches a draft.
            const match = (await publishedPosts()).find(
                (post) =>
                    post.slug === slug ||
                    (isNotionId(slug) && sameId(post.id, slug))
            );
            if (!match) return;
            const post = await source.fetchNotion('blog', match.id);
            if (!post?.page.publishedDate) return;
            const value: WritingDocument = {
                ...summarize(post.page),
                readingTimeMinutes: estimateReadingTime(post.blocks.results),
                ...bounded(notionBlocksToMarkdown(post.blocks.results)),
            };
            if (articles.size >= MAX_CACHED_ARTICLES) articles.clear();
            articles.set(slug, { at: now(), value });
            return value;
        },
    };
}

export type Writing = ReturnType<typeof createWriting>;

const tokens = (value: string) =>
    value
        .toLowerCase()
        .split(/[^\p{L}\p{N}+#.]+/u)
        .filter(Boolean);

/** Rank by title, tag, then description matches; newest first within a tie. */
export function searchWriting(
    items: WritingSummary[],
    query: string | undefined,
    tag: string | undefined
): WritingSummary[] {
    const wanted = tokens(query ?? '');
    const scored = items
        .filter(
            (item) =>
                !tag ||
                item.tags.some(
                    (value) => value.toLowerCase() === tag.toLowerCase()
                )
        )
        .map((item) => {
            const title = item.title.toLowerCase();
            const description = item.description.toLowerCase();
            const tags = item.tags.join(' ').toLowerCase();
            const score = wanted.reduce(
                (sum, token) =>
                    sum +
                    (title.includes(token) ? 3 : 0) +
                    (tags.includes(token) ? 2 : 0) +
                    (description.includes(token) ? 1 : 0),
                0
            );
            return { item, score };
        })
        .filter(({ score }) => !wanted.length || score > 0);
    return scored
        .sort(
            (a, b) =>
                b.score - a.score || b.item.date.localeCompare(a.item.date)
        )
        .map(({ item }) => item);
}
