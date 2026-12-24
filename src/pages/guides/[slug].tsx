import type {
    GetStaticPaths,
    GetStaticProps,
    InferGetStaticPropsType,
} from 'next';
import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';

import { EditorialMasthead, PageSeo, TextLink } from '@components/Editorial';
import GuideContent from '@components/GuideContent';
import InkRule from '@components/InkRule';
import SignatureMark from '@components/SignatureMark';
import BreadcrumbJsonLd from '../../components/BreadcrumbJsonLd';
import { guides, type Guide } from '../../data/guides';
import { getBaseUrl } from '../../utils/baseUrl';
import { formatNotionDate } from '../../utils/date';

interface Props {
    guide: Guide;
    next: Pick<Guide, 'slug' | 'title'>;
}

export const getStaticPaths: GetStaticPaths = async () => ({
    paths: guides.map(({ slug }) => ({ params: { slug } })),
    fallback: false,
});

export const getStaticProps: GetStaticProps<Props, { slug: string }> = async ({
    params,
}) => {
    const index = guides.findIndex(({ slug }) => slug === params?.slug);
    const guide = guides[index];
    if (!guide) return { notFound: true };
    const { slug, title } = guides[(index + 1) % guides.length]!;
    return { props: { guide, next: { slug, title } } };
};

export default function GuidePage({
    guide,
    next,
}: InferGetStaticPropsType<typeof getStaticProps>) {
    const baseUrl = getBaseUrl();
    return (
        <>
            <PageSeo
                title={guide.title}
                description={guide.description}
                path={`/guides/${guide.slug}`}
            />
            <BreadcrumbJsonLd
                items={[
                    { name: 'Home', url: `${baseUrl}/` },
                    { name: 'Guides', url: `${baseUrl}/guides` },
                    {
                        name: guide.title,
                        url: `${baseUrl}/guides/${guide.slug}`,
                    },
                ]}
            />
            <article className="reading-article page-container">
                <EditorialMasthead className="article-intro">
                    <Link href="/guides" className="article-back">
                        <FiArrowLeft aria-hidden="true" /> All guides
                    </Link>
                    <h1>{guide.title}</h1>
                    <p className="guide-takeaway">{guide.takeaway}</p>
                    <div className="article-meta">
                        <Link href="/about" rel="author">
                            Adam Hultman
                        </Link>
                        <span>
                            Updated{' '}
                            <time dateTime={guide.updated}>
                                {formatNotionDate(guide.updated, {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </time>
                        </span>
                    </div>
                </EditorialMasthead>
                <nav
                    className="guide-contents paper-mat"
                    aria-label="On this page"
                >
                    <p className="eyebrow">On this page</p>
                    <ol>
                        {guide.sections.map((section) => (
                            <li key={section.id}>
                                <a href={`#${section.id}`}>{section.title}</a>
                            </li>
                        ))}
                    </ol>
                </nav>
                <div className="article-body guide-body">
                    <GuideContent sections={guide.sections} />
                    <section aria-labelledby="sources-title">
                        <h2 id="sources-title">Sources and further reading</h2>
                        <ul>
                            {guide.sources.map((source) => (
                                <li key={source.href}>
                                    <TextLink href={source.href}>
                                        {source.label}
                                    </TextLink>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
                <div className="personal-signoff">
                    <InkRule />
                    <p>
                        If you tried this and it didn’t hold up,{' '}
                        <Link href="/contact">
                            I’d like to hear what happened
                        </Link>
                        .
                    </p>
                    <SignatureMark />
                </div>
                <nav className="guide-next" aria-label="Continue reading">
                    <p className="eyebrow">Next guide</p>
                    <TextLink href={`/guides/${next.slug}`}>
                        {next.title}
                    </TextLink>
                </nav>
            </article>
        </>
    );
}
