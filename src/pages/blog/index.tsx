import { useState } from 'react';
import Link from 'next/link';
import { FiArrowRight, FiSearch } from 'react-icons/fi';
import { LedgerIndex, PageIntro, PageSeo } from '@components/Editorial';
import ArticleList from '@components/ArticleList';
import WritingTags from '@components/WritingTags';
import styles from '@components/Writing.module.css';
import { fetchBlogPostsWithReadingTime } from '../../services/notion';
import { BlogPost } from '../../types/notion';
import { formatNotionDate } from '../../utils/date';

const topics = [
    {
        id: 'ai-development',
        title: 'AI-assisted development',
        description:
            'Coding agents, multi-agent workflows, and reviewing AI-assisted changes before shipping them.',
    },
    {
        id: 'react-nextjs',
        title: 'React and Next.js',
        description:
            'Component patterns, TypeScript, real-time data with WebSockets, and deploying React applications.',
    },
    {
        id: 'performance-and-systems',
        title: 'Performance, architecture, and security',
        description:
            'Frontend performance beyond Lighthouse scores, full-stack architecture, and safer software.',
    },
];

function topicFor(post: BlogPost) {
    if (post.tags.includes('AI')) return 'ai-development';
    if (
        post.tags.some((tag) =>
            ['React', 'NextJS', 'Next.js', 'TypeScript'].includes(tag)
        )
    )
        return 'react-nextjs';
    return 'performance-and-systems';
}

function FeaturedArticle({ post }: { post: BlogPost }) {
    return (
        <section className={styles.featured} aria-labelledby="featured-title">
            <p className={styles.eyebrow}>Featured</p>
            <h2 id="featured-title">{post.title}</h2>
            {post.description && (
                <p className={styles.featuredDescription}>{post.description}</p>
            )}
            <div className={styles.featuredMeta}>
                {post.publishedDate && (
                    <time dateTime={post.publishedDate}>
                        {formatNotionDate(post.publishedDate, {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                        })}
                    </time>
                )}
                {post.readingTime && <span>{post.readingTime} min read</span>}
                <WritingTags tags={post.tags} />
            </div>
            <Link
                className={styles.featuredLink}
                href={`/blog/${post.slug}`}
                prefetch={false}
            >
                Read article <FiArrowRight aria-hidden="true" />
            </Link>
        </section>
    );
}

export default function BlogPage({ posts }: { posts: BlogPost[] }) {
    const [query, setQuery] = useState('');
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const featured = posts[0];
    const sections = topics
        .map((topic, index) => ({
            ...topic,
            number: index + 1,
            posts: posts.filter((post) => {
                if (topicFor(post) !== topic.id) return false;
                const text = [post.title, topic.title, ...post.tags]
                    .join(' ')
                    .toLowerCase();
                return words.every((word) => text.includes(word));
            }),
        }))
        .filter((topic) => topic.posts.length > 0);
    const total = sections.reduce((sum, topic) => sum + topic.posts.length, 0);

    return (
        <>
            <PageSeo
                title="Writing on React, Next.js & AI Development"
                path="/blog"
                description="Adam Hultman’s articles on software engineering, React, Next.js, performance, and AI-assisted development."
            />
            <div className={`page-container ${styles.hub}`}>
                <PageIntro label="Writing" title="Working notes.">
                    This is where I write down what I wish I’d known before I
                    started: where React and Next.js trip me up, what I check
                    when AI writes code, and what actually makes software
                    faster.{' '}
                    {/* RSS is an XML document and needs a full navigation. */}
                    {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                    <a className="writing-rss" href="/feed.xml">
                        Subscribe via RSS ↗
                    </a>
                </PageIntro>
                {featured ? (
                    <>
                        <FeaturedArticle post={featured} />
                        <div
                            className={styles.filter}
                            role="search"
                            aria-label="Writing archive"
                        >
                            <label htmlFor="writing-filter">
                                Filter the archive
                            </label>
                            <div className={styles.filterField}>
                                <FiSearch aria-hidden="true" />
                                <input
                                    id="writing-filter"
                                    type="search"
                                    placeholder="Filter articles by title, topic, or tag..."
                                    value={query}
                                    onChange={(event) =>
                                        setQuery(event.target.value)
                                    }
                                />
                            </div>
                            <p className={styles.filterStatus} role="status">
                                {words.length > 0 &&
                                    (total === 0
                                        ? 'No articles match your filter.'
                                        : `${total} matching ${total === 1 ? 'article' : 'articles'}`)}
                            </p>
                        </div>
                        {sections.length > 0 && (
                            <nav
                                className="section-nav"
                                aria-label="Writing topics"
                            >
                                {sections.map((topic) => (
                                    <a
                                        key={topic.id}
                                        className={styles.topicLink}
                                        href={`#${topic.id}`}
                                    >
                                        {topic.title}
                                        <span className={styles.topicCount}>
                                            {topic.posts.length}
                                        </span>
                                    </a>
                                ))}
                            </nav>
                        )}
                        {sections.map((topic) => (
                            <section
                                key={topic.id}
                                id={topic.id}
                                className="writing-topic"
                                aria-labelledby={`${topic.id}-title`}
                            >
                                <header>
                                    <LedgerIndex>0{topic.number}</LedgerIndex>
                                    <h2 id={`${topic.id}-title`}>
                                        {topic.title}
                                    </h2>
                                    <p>{topic.description}</p>
                                </header>
                                <ArticleList
                                    posts={topic.posts}
                                    headingLevel={3}
                                    showMeta
                                />
                            </section>
                        ))}
                    </>
                ) : (
                    <div className="article-list empty-writing">
                        <p>
                            The writing archive is temporarily unavailable.
                            Please try again later.
                        </p>
                    </div>
                )}
            </div>
        </>
    );
}

export async function getStaticProps() {
    // Throwing on an upstream failure preserves the last successful ISR page.
    const posts = await fetchBlogPostsWithReadingTime({
        page_size: 100,
        all: true,
        sorts: [{ property: 'Published', direction: 'descending' }],
    });
    return {
        props: { posts: posts },
        revalidate: posts.length ? 3600 : 60,
    };
}
