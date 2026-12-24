import { NextSeo } from 'next-seo';
import Link from 'next/link';
import JsonLd from '@components/JsonLd';
import ArticleList from '@components/ArticleList';
import { featuredWriting } from '../data/writing';
import { projects } from '../data/projects';
import { LedgerIndex, TextLink } from '@components/Editorial';
import Landscape from '@components/Home/Landscape';
import SignatureMark from '@components/SignatureMark';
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
                    <p className={styles.stamp}>
                        Vancouver, BC · Studio notebook
                    </p>
                    <h1 className={styles.name}>Adam Hultman</h1>
                    <p className={styles.statement}>
                        I’m a software engineer in Vancouver. I build for people
                        with a job to finish or an idea they want to try.
                    </p>
                    <div className={styles.actions}>
                        <TextLink href="/work">Selected work</TextLink>
                        <TextLink href="/contact">Get in touch</TextLink>
                    </div>
                </header>
            </section>
            <div className={`page-container ${styles.ledger}`}>
                <InkRule />
                <section className={`${styles.section} ${styles.note}`}>
                    <header>
                        <LedgerIndex>01</LedgerIndex>
                        <h2>A note from Adam</h2>
                    </header>
                    <div className={`paper-mat ${styles.letter}`}>
                        <p>
                            I like the moment someone shows me the workaround
                            they’ve been using for months. It tells me more than
                            a clean spec ever could. This site is where I keep
                            the work that comes out of paying attention like
                            that.
                        </p>
                        <SignatureMark />
                    </div>
                </section>
                <section
                    id="work"
                    className={`${styles.section} ${styles.index}`}
                >
                    <header>
                        <LedgerIndex>02</LedgerIndex>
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
                        <LedgerIndex>03</LedgerIndex>
                        <h2>Perspective Labs Inc.</h2>
                        <p className="folio-note">The independent studio</p>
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
                <section className={styles.section}>
                    <header>
                        <LedgerIndex>04</LedgerIndex>
                        <h2>Writing &amp; guides</h2>
                        <p className="folio-note">
                            What I wish I’d known at the start
                        </p>
                    </header>
                    <div>
                        <div
                            className={`writing-preview ${styles.writingHead}`}
                        >
                            <p className={styles.topics}>
                                <Link href="/blog#ai-development">
                                    AI-assisted development
                                </Link>
                                {' · '}
                                <Link href="/blog#react-nextjs">
                                    React and Next.js
                                </Link>
                                {' · '}
                                <Link href="/blog#performance-and-systems">
                                    Systems
                                </Link>
                            </p>
                            <div className={styles.actions}>
                                <TextLink href="/blog">All writing</TextLink>
                                <TextLink href="/guides">
                                    Read the guides
                                </TextLink>
                            </div>
                        </div>
                        <ArticleList posts={featuredWriting} />
                    </div>
                </section>
            </div>
        </>
    );
}
