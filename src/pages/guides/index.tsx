import {
    ContactClose,
    LedgerIndex,
    PageIntro,
    PageSeo,
} from '@components/Editorial';
import InkRule from '@components/InkRule';
import SignatureMark from '@components/SignatureMark';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import { guides } from '../../data/guides';

export default function Guides() {
    return (
        <>
            <PageSeo
                title="AI Agent Development Guides"
                path="/guides"
                description="Practical guides to building software with Claude Code and other AI agents: delivery method, models, skills, hooks, MCP, quality gates, and proof of work."
            />
            <div className="page-container">
                <PageIntro label="Guides" title="Building with AI agents.">
                    These are the notes I’d hand someone before their first week
                    of building with a coding agent. I use Claude Code in the
                    examples, but the point is learning what to check before you
                    trust the result.
                </PageIntro>
                <InkRule />
                <div className="article-list guide-list">
                    {guides.map((guide, index) => (
                        <article className="article-row" key={guide.slug}>
                            <LedgerIndex>
                                {String(index + 1).padStart(2, '0')}
                            </LedgerIndex>
                            <div>
                                <h2>
                                    <Link
                                        href={`/guides/${guide.slug}`}
                                        prefetch={false}
                                    >
                                        {guide.title}
                                    </Link>
                                </h2>
                                <p>{guide.description}</p>
                            </div>
                            <span className="article-arrow" aria-hidden="true">
                                <FiArrowRight />
                            </span>
                        </article>
                    ))}
                </div>
                <div className="personal-signoff guide-signoff">
                    <p>Take what helps. Change what doesn’t.</p>
                    <SignatureMark />
                </div>
            </div>
            <ContactClose />
        </>
    );
}
