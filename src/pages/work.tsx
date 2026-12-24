import {
    ContactClose,
    LedgerIndex,
    PageIntro,
    PageSeo,
    TextLink,
} from '@components/Editorial';
import { professionalWork } from '../data/work';
import {
    groupedOpenSourceProjects,
    openSourceAnchor,
} from '../data/openSource';
import AgentTraceDemo from '@components/Home/AgentTraceDemo';
import ProjectList from '@components/ProjectList';
import {
    PerformanceFigure,
    ProjectPreview,
    PublishingFlow,
} from '@components/PortfolioVisuals';

export default function Work() {
    return (
        <>
            <PageSeo
                title="Selected work"
                path="/work"
                description="Adam Hultman’s engineering ownership at Kopperfield spans product delivery, operations, infrastructure, reliability, and performance. Explore his work and independent projects."
            />
            <div className="page-container">
                <PageIntro label="Work" title="Selected work.">
                    Shipped, shipping, and a few things I&apos;m still arguing
                    with.
                </PageIntro>
                <nav className="section-nav" aria-label="Work sections">
                    <a href="#kopperfield">Kopperfield</a>
                    <a href="#perspective-labs">Perspective Labs</a>
                    <a href="#this-site">This site</a>
                    <a href="#open-source">Open source</a>
                    <a href="#earlier-work">Earlier work</a>
                </nav>
                <section id="kopperfield" className="work-section">
                    <div className="work-section-title">
                        <p className="folio-note">
                            <LedgerIndex>01</LedgerIndex> · Professional work
                        </p>
                        <h2>{professionalWork.name}</h2>
                        <p>{professionalWork.role}</p>
                    </div>
                    <div className="work-section-content">
                        <p>
                            I’m Kopperfield’s sole full-time engineer. I build
                            the software electrical contractors use and look
                            after the operations and infrastructure that keep it
                            dependable.
                        </p>
                        <p className="technology-line">
                            {professionalWork.technologies.join(' · ')}
                        </p>
                        <TextLink href={professionalWork.href}>
                            Visit Kopperfield
                        </TextLink>
                        <TextLink href="/blog/ai-assisted-development-at-kopperfield">
                            Read about our development process
                        </TextLink>
                    </div>
                    <div className="work-highlights">
                        <PerformanceFigure />
                        <div className="work-outcomes">
                            <article>
                                <h3>From idea to release</h3>
                                <p>
                                    I take features from an idea to a release on
                                    the web, Android, and iOS.
                                </p>
                            </article>
                            <article>
                                <h3>Keeping the business running</h3>
                                <p>
                                    I look after billing, automate manual work,
                                    and check that a release doesn’t break
                                    something people already rely on.
                                </p>
                            </article>
                        </div>
                    </div>
                </section>
                <section id="perspective-labs" className="work-section">
                    <div className="work-section-title">
                        <p className="folio-note">
                            <LedgerIndex>02</LedgerIndex> · Independent products
                        </p>
                        <h2>
                            Perspective Labs
                            <span className="company-suffix"> Inc.</span>
                        </h2>
                    </div>
                    <div className="work-section-content">
                        <p>
                            I’m building three products here on my own. They’re
                            at different stages, so I’ve made a point of saying
                            what works now and what I still need to find out.
                        </p>
                    </div>
                    <ProjectList
                        renderPreview={(slug) => <ProjectPreview slug={slug} />}
                    />
                </section>
                <section id="this-site" className="work-section">
                    <div className="work-section-title">
                        <p className="folio-note">
                            <LedgerIndex>03</LedgerIndex> · Open-source case
                            study
                        </p>
                        <h2>Publishing without a second CMS</h2>
                        <p>
                            hultman.dev · Design, implementation, and
                            maintenance
                        </p>
                    </div>
                    <div className="work-section-content">
                        <p>
                            I wanted to write where I already keep my notes:
                            Notion. Next.js publishes the finished pieces,
                            leaves my drafts alone, and keeps the last good page
                            up if a refresh fails. I test those boundaries, as
                            well as reading and moving around the site on a
                            keyboard or phone.
                        </p>
                        <TextLink href="https://github.com/ACHultman/achultman-web">
                            Read the source and tests
                        </TextLink>
                        <TextLink href="https://github.com/ACHultman/achultman-web/pull/139">
                            Review the security changes
                        </TextLink>
                    </div>
                    <PublishingFlow />
                </section>
                <section id="open-source" className="work-section">
                    <div className="work-section-title">
                        <p className="folio-note">
                            <LedgerIndex>04</LedgerIndex> · Public repositories
                        </p>
                        <h2>Open source</h2>
                        <p>
                            Smaller things I’ve put on GitHub. Each one is
                            described as it stands on its default branch.
                        </p>
                    </div>
                    <div className="work-section-content">
                        {groupedOpenSourceProjects.map(
                            ({ title, projects }) => (
                                <section
                                    key={title}
                                    className="open-source-group"
                                    aria-label={title}
                                >
                                    <h3>{title}</h3>
                                    <ul
                                        className="open-source-list"
                                        role="list"
                                    >
                                        {projects.map((project) => (
                                            <li
                                                key={project.name}
                                                id={openSourceAnchor(
                                                    project.name
                                                )}
                                            >
                                                <h4>
                                                    <a
                                                        href={project.href}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        {project.name}
                                                    </a>
                                                </h4>
                                                <p className="project-status">
                                                    {project.meta}
                                                </p>
                                                <p>{project.description}</p>
                                                {[
                                                    project.evidence,
                                                    project.site,
                                                ].map((link) =>
                                                    link ? (
                                                        <TextLink
                                                            key={link.href}
                                                            href={link.href}
                                                        >
                                                            {link.label}
                                                        </TextLink>
                                                    ) : null
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )
                        )}
                        <TextLink href="https://github.com/ACHultman">
                            Everything else on GitHub
                        </TextLink>
                    </div>
                </section>
                <section id="earlier-work" className="work-section">
                    <div className="work-section-title">
                        <p className="folio-note">
                            <LedgerIndex>05</LedgerIndex> · Experience
                        </p>
                        <h2>Earlier work</h2>
                    </div>
                    <div className="work-section-content">
                        <p>
                            Previously, at Assembly Digital, I built publishing
                            tools and automation across WordPress, AWS, and
                            AI-assisted editorial workflows.
                        </p>
                        <TextLink href="/resume">View résumé</TextLink>
                    </div>
                </section>
            </div>
            <AgentTraceDemo />
            <ContactClose />
        </>
    );
}
