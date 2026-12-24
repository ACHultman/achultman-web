import { NextSeo } from 'next-seo';
import Link from 'next/link';
import JsonLd from '@components/JsonLd';
import ArticleList from '@components/ArticleList';
import { featuredWriting } from '../data/writing';
import { projects } from '../data/projects';
import { TextLink } from '@components/Editorial';
import { editorialFont } from '../styles/editorialFont';
import Landscape from '@components/Home/Landscape';
import styles from '@components/Home/Home.module.css';

export default function Index() {
    return (
        <div className={editorialFont.variable}>
            <NextSeo
                title="Adam Hultman | Software Engineer in Vancouver"
                titleTemplate="%s"
                description="Adam Hultman builds web and mobile software at Kopperfield, and independent products in property intelligence, AI video, and audio through Perspective Labs."
                canonical="https://hultman.dev"
            />
            <JsonLd />
            <section className={styles.hero}>
                <Landscape />
                <header className={`page-container ${styles.intro}`}>
                    <h1 className={styles.name}>Adam Hultman</h1>
                    <p className={styles.statement}>
                        Software engineer in Vancouver, building dependable
                        software and creative tools.
                    </p>
                    <div className={styles.actions}>
                        <TextLink href="/work">Selected work</TextLink>
                        <TextLink href="/contact">Get in touch</TextLink>
                    </div>
                </header>
            </section>
            <section
                id="work"
                className={`page-container ${styles.section} ${styles.index}`}
            >
                <h2 className="eyebrow">Professional work</h2>
                <ul role="list">
                    <li>
                        <Link href="/work#kopperfield" prefetch={false}>
                            Kopperfield
                        </Link>
                        <p>
                            Web and mobile software for electrical contractors.
                        </p>
                    </li>
                </ul>
            </section>
            <section
                className={`page-container ${styles.section} ${styles.index}`}
            >
                <h2 className="eyebrow">Perspective Labs Inc.</h2>
                <ul role="list">
                    {projects.map(({ slug, name, discipline }) => (
                        <li key={slug}>
                            <Link
                                href={`/work/${slug}`}
                                prefetch={false}
                                aria-label={`Explore ${name}`}
                            >
                                {name}
                            </Link>
                            <p>{discipline}</p>
                        </li>
                    ))}
                </ul>
            </section>
            <section
                className={`page-container ${styles.section} ${styles.writing}`}
            >
                <div className={`writing-preview ${styles.writingHead}`}>
                    <h2 className="eyebrow">Writing</h2>
                    <p className={styles.topics}>
                        <Link href="/blog#ai-development">
                            AI-assisted development
                        </Link>
                        {' · '}
                        <Link href="/blog#react-nextjs">React and Next.js</Link>
                        {' · '}
                        <Link href="/blog#performance-and-systems">
                            Systems
                        </Link>
                    </p>
                    <TextLink href="/blog">All writing</TextLink>
                </div>
                <ArticleList posts={featuredWriting} />
            </section>
        </div>
    );
}
