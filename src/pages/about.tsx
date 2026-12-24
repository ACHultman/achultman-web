import {
    LedgerIndex,
    PageIntro,
    PageSeo,
    TextLink,
} from '@components/Editorial';
import Image from 'next/image';
import Link from 'next/link';
import type { GetStaticProps } from 'next';
import GitHubActivity from '../components/GitHubActivity';
import SignatureMark from '../components/SignatureMark';
import { fetchGitHubActivity } from '../services/github-activity';
import type { GitHubActivity as Activity } from '../types/github-activity';

const principles = [
    [
        'Ask someone to show me how they do it now.',
        'I learn more from the step they work around than from a tidy diagram of how it’s supposed to go.',
    ],
    [
        'Leave the reasoning where someone can find it.',
        'I want the next person to know why I did it this way. Sometimes the next person is me, and I won’t remember either.',
    ],
    [
        'Check back after it ships.',
        'I write tests before release and listen afterward. Often the first week tells me what I missed.',
    ],
];

export default function About({ activity }: { activity: Activity | null }) {
    return (
        <>
            <PageSeo
                title="About"
                path="/about"
                description="Adam Hultman is a Vancouver software engineer responsible for engineering operations and product delivery at Kopperfield, with independent work in AI and audio."
            />
            <div className="page-container about-page">
                <PageIntro label="About" title="A bit about me." />
                <section className="about-row" aria-label="Background">
                    <figure className="paper-mat portrait-print">
                        <Image
                            className="about-portrait"
                            src="/images/adam-real.webp"
                            alt="Portrait of Adam Hultman"
                            width={900}
                            height={900}
                            sizes="(max-width: 767px) 160px, 240px"
                        />
                        <figcaption className="folio-note">
                            A moment outdoors
                        </figcaption>
                    </figure>
                    <div className="prose">
                        <p className="lead">
                            Hi, I’m Adam. I’m a software engineer in Vancouver.
                        </p>
                        <p>
                            I like seeing a problem all the way through: finding
                            out where someone gets stuck, sketching a way
                            through it, then building and shipping it. I care as
                            much about what happens behind a button as what it
                            feels like to press it.
                        </p>
                        <p>
                            I’m Kopperfield’s sole full-time engineer. I build
                            and ship web and mobile software for electrical
                            contractors, and I look after what keeps it running:
                            infrastructure, reliability, performance, and the
                            day-to-day engineering work. I also automate manual
                            processes and take care of subscriptions and
                            billing.
                        </p>
                        <p>
                            In company meetings I explain what’s working, what
                            needs attention, and what we can afford to leave
                            alone for now.
                        </p>
                        <p>
                            Through Perspective Labs Inc., I’m developing{' '}
                            <Link href="/work/property-intelligence">
                                Tenurel
                            </Link>
                            , a property intelligence product;{' '}
                            <Link href="/work/parallax-studio">
                                Parallax Studio
                            </Link>
                            , an AI video application; and{' '}
                            <Link href="/work/earbud">Earbud</Link>, a C++ audio
                            plugin. It’s where I get to follow very different
                            questions, from making sense of property documents
                            to what a music session can tell you about listening
                            levels.
                        </p>
                        <p>
                            Previously, I built publishing tools and automation
                            at Assembly Digital. I studied Software Engineering
                            at the University of Victoria, specializing in
                            cybersecurity and privacy.
                        </p>
                    </div>
                </section>
                <GitHubActivity activity={activity} />
                <section className="about-row" id="fit">
                    <h2>
                        How I approach
                        <br className="desktop-break" /> the work
                    </h2>
                    <div className="principles">
                        {principles.map(([title, detail], index) => (
                            <div key={title}>
                                <LedgerIndex>0{index + 1}</LedgerIndex>
                                <h3>{title}</h3>
                                <p>{detail}</p>
                            </div>
                        ))}
                    </div>
                </section>
                <section className="about-row">
                    <h2>Tools I use</h2>
                    <dl className="working-stack">
                        <div>
                            <dt>Web</dt>
                            <dd>TypeScript, React, Next.js</dd>
                        </div>
                        <div>
                            <dt>Backend</dt>
                            <dd>Python, Django, GraphQL, PostgreSQL</dd>
                        </div>
                        <div>
                            <dt>Mobile</dt>
                            <dd>React Native</dd>
                        </div>
                        <div>
                            <dt>Audio</dt>
                            <dd>C++, JUCE, digital signal processing</dd>
                        </div>
                        <div>
                            <dt>Also</dt>
                            <dd>
                                AWS, automated testing, applied AI workflows
                            </dd>
                        </div>
                    </dl>
                </section>
                <section className="about-row">
                    <h2>Reading</h2>
                    <div className="prose">
                        <p>
                            I keep the books I recommend and the links I find
                            myself looking up again here.
                        </p>
                        <div className="inline-actions">
                            <TextLink href="/books">Books</TextLink>
                            <TextLink href="/bookmarks">Bookmarks</TextLink>
                        </div>
                    </div>
                </section>
                <section className="about-row">
                    <p className="eyebrow">Away from the keyboard</p>
                    <div className="prose">
                        <p>
                            Outside work, I run, travel, go to stand-up shows,
                            and lose time to astrophysics rabbit holes.
                        </p>
                        <div className="inline-actions">
                            <TextLink href="/resume">View résumé</TextLink>
                            <TextLink href="/contact">Write me a note</TextLink>
                        </div>
                        <div className="personal-signoff">
                            <p>Thanks for stopping by.</p>
                            <SignatureMark />
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

export const getStaticProps: GetStaticProps<{
    activity: Activity | null;
}> = async ({ revalidateReason }) => {
    try {
        return {
            props: { activity: await fetchGitHubActivity() },
            revalidate: 21_600,
        };
    } catch (error) {
        // Failed regeneration keeps the last successful page and its real dates.
        // A first build can still publish About, then retry after five minutes.
        if (revalidateReason !== 'build') throw error;
        console.warn(
            'GitHub activity unavailable during the About page build.'
        );
        return { props: { activity: null }, revalidate: 300 };
    }
};
