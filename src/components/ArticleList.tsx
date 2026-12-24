import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import { formatNotionDate } from '../utils/date';
import { captureEvent } from '../lib/analytics';
import WritingTags from './WritingTags';
import styles from './Writing.module.css';

export interface ArticleSummary {
    slug: string;
    title: string;
    description: string;
    publishedDate: string | null;
    readingTime?: number;
    tags?: string[];
}

export default function ArticleList({
    posts,
    headingLevel = 2,
    showMeta = false,
}: {
    posts: ArticleSummary[];
    headingLevel?: 2 | 3;
    showMeta?: boolean;
}) {
    const Heading = headingLevel === 3 ? 'h3' : 'h2';
    return (
        <div className="article-list">
            {posts.map((post) => (
                <article className="article-row" key={post.slug}>
                    <time dateTime={post.publishedDate || undefined}>
                        {post.publishedDate
                            ? formatNotionDate(post.publishedDate)
                            : ''}
                    </time>
                    <div>
                        <Heading>
                            <Link
                                href={`/blog/${post.slug}`}
                                prefetch={false}
                                onClick={() =>
                                    captureEvent('blog_post_clicked', {
                                        post_slug: post.slug,
                                    })
                                }
                            >
                                {post.title}
                            </Link>
                        </Heading>
                        {post.description && <p>{post.description}</p>}
                        {showMeta && (post.readingTime || post.tags?.length) ? (
                            <div className={styles.rowMeta}>
                                {post.readingTime && (
                                    <span>{post.readingTime} min read</span>
                                )}
                                <WritingTags tags={post.tags} />
                            </div>
                        ) : null}
                    </div>
                    <span className="article-arrow" aria-hidden="true">
                        <FiArrowRight />
                    </span>
                </article>
            ))}
        </div>
    );
}
