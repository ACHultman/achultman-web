import { ContactClose, PageIntro, PageSeo } from '@components/Editorial';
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
                    How to get software you can trust from coding agents. The
                    examples use Claude Code; the engineering habits carry over
                    to other tools. Start with the method, or jump to the part
                    that is slowing you down.
                </PageIntro>
                <div className="article-list guide-list">
                    {guides.map((guide, index) => (
                        <article className="article-row" key={guide.slug}>
                            <span aria-hidden="true">
                                {String(index + 1).padStart(2, '0')}
                            </span>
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
                            <FiArrowRight
                                className="article-arrow"
                                aria-hidden="true"
                            />
                        </article>
                    ))}
                </div>
            </div>
            <ContactClose />
        </>
    );
}
