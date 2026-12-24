import { NextSeo } from 'next-seo';
import Link from 'next/link';
import JsonLd from '@components/JsonLd';
import ArticleList from '@components/ArticleList';
import { featuredWriting } from '../data/writing';
import { projects } from '../data/projects';
import { homeOpenSourceProjects, openSourceAnchor } from '../data/openSource';
import { LedgerIndex, TextLink } from '@components/Editorial';
import Landscape from '@components/Home/Landscape';
import InkRule from '@components/InkRule';
import styles from '@components/Home/Home.module.css';

export default function Index() {
    return (
        <>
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
                    <p className={styles.stamp}>Vancouver, BC · 49.28° N</p>
                    <h1 className={styles.name}>Adam Hultman</h1>
                    <p className={styles.statement}>
                        Software engineer in Vancouver. I&apos;m the entire
                        engineering department at Kopperfield, building the web
                        and mobile software electrical contractors run their day
                        on.
                    </p>
                    <div className={styles.actions}>
                        <TextLink href="/work">Selected work</TextLink>
                        <TextLink href="https://github.com/ACHultman">
                            Code on GitHub
                        </TextLink>
                        <TextLink href="/contact">Get in touch</TextLink>
                    </div>
                </header>
            </section>
            <div className={`page-container ${styles.ledger}`}>
                <InkRule />
                <section
                    id="work"
                    className={`${styles.section} ${styles.index}`}
                >
                    <header>
                        <LedgerIndex>01</LedgerIndex>
                        <h2>The day job</h2>
                        <p className="folio-note">Software for the trades</p>
                    </header>
                    <ul role="list">
                        <li>
                            <Link href="/work#kopperfield" prefetch={false}>
                                Kopperfield
                            </Link>
                            <p>
                                I build web and mobile software for electrical
                                contractors.
                            </p>
                        </li>
                    </ul>
                </section>
                <section className={`${styles.section} ${styles.index}`}>
                    <header>
                        <LedgerIndex>02</LedgerIndex>
                        <h2>Perspective Labs Inc.</h2>
                        <p className="folio-note">The independent studio</p>
                        <p className={styles.ledgerNote}>
                            I also take on{' '}
                            <Link href="/consulting" prefetch={false}>
                                consulting
                            </Link>{' '}
                            for AI integration, workflow automation, and custom
                            software.
                        </p>
                    </header>
                    <ul role="list">
                        {projects.map(({ slug, name, homeNote }) => (
                            <li key={slug}>
                                <Link
                                    href={`/work/${slug}`}
                                    prefetch={false}
                                    aria-label={`Explore ${name}`}
                                >
                                    {name}
                                </Link>
                                <p>{homeNote}</p>
                            </li>
                        ))}
                    </ul>
                </section>
                <section className={`${styles.section} ${styles.index}`}>
                    <header>
                        <LedgerIndex>03</LedgerIndex>
                        <h2>Open source</h2>
                        <p className="folio-note">Public repositories</p>
                        <p className={styles.ledgerNote}>
                            Three of the{' '}
                            <Link href="/work#open-source" prefetch={false}>
                                public repositories
                            </Link>{' '}
                            on the work page.
                        </p>
                    </header>
                    <ul role="list">
                        {homeOpenSourceProjects.map(({ name, homeNote }) => (
                            <li key={name}>
                                <Link
                                    href={`/work#${openSourceAnchor(name)}`}
                                    prefetch={false}
                                >
                                    {name}
                                </Link>
                                <p>{homeNote}</p>
                            </li>
                        ))}
                    </ul>
                </section>
                <section className={styles.section}>
                    <header>
                        <LedgerIndex>04</LedgerIndex>
                        <h2>Writing &amp; guides</h2>
                        <p className="folio-note">
                            Field notes from shipping with agents.
                        </p>
                    </header>
                    <div>
                        <div
                            className={`writing-preview ${styles.writingHead}`}
                        >
                            <p className={styles.ledgerNote}>
                                I write{' '}
                                <Link href="/guides" prefetch={false}>
                                    guides on building with AI agents
                                </Link>{' '}
                                and checking the code they produce.
                            </p>
                            <p className={styles.topics}>
                                <Link href="/blog#ai-development">
                                    AI-assisted development
                                </Link>
                                {' · '}
                                <Link href="/blog#performance-and-systems">
                                    Systems
                                </Link>
                            </p>
                            <div className={styles.actions}>
                                <TextLink href="/blog">All writing</TextLink>
                            </div>
                        </div>
                        <ArticleList posts={featuredWriting} />
                    </div>
                </section>
            </div>
        </>
    );
}
