import { Fragment } from 'react';
import { PageIntro, PageSeo, TextLink } from '@components/Editorial';
import { FiDownload } from 'react-icons/fi';
import { resume } from '../data/resume';
import { projects } from '../data/projects';
import Link from 'next/link';

const [currentRole, assemblyRole] = resume.experience as [
    (typeof resume.experience)[number],
    (typeof resume.experience)[number],
];

export default function Resume() {
    return (
        <>
            <PageSeo
                title="Résumé"
                path="/resume"
                description="Adam Hultman’s experience as Kopperfield’s sole full-time engineer, with ownership of product delivery, engineering operations, infrastructure, and performance."
            />
            <div className="page-container reading-page resume-page">
                <PageIntro label="Résumé" title={resume.name}>
                    {resume.headline}
                </PageIntro>
                <div className="resume-toolbar">
                    <a
                        className="button-primary resume-download"
                        href={resume.pdfPath}
                        download
                    >
                        Download PDF <FiDownload aria-hidden="true" />
                    </a>
                    <button
                        className="quiet-link"
                        type="button"
                        onClick={() => window.print()}
                    >
                        Print résumé
                    </button>
                </div>
                <div className="prose">
                    <p className="resume-contact">
                        {resume.links.map((link, index) => (
                            <Fragment key={link.href}>
                                {index > 0 && ' · '}
                                <a href={link.href}>{link.label}</a>
                            </Fragment>
                        ))}
                    </p>
                    <h2>Experience</h2>
                    <section className="resume-item resume-current-role">
                        <h3>{currentRole.organization}</h3>
                        <p className="resume-meta">
                            <span>{currentRole.title}</span>
                            <span>{currentRole.dateRange}</span>
                        </p>
                        <p className="resume-context">{currentRole.context}</p>
                        <ul className="resume-bullets">
                            {currentRole.highlights.map((highlight) => (
                                <li key={highlight}>{highlight}</li>
                            ))}
                        </ul>
                    </section>
                    <section className="resume-item">
                        <h3>{assemblyRole.organization}</h3>
                        <p className="resume-meta">
                            <span>{assemblyRole.title}</span>
                            <span>{assemblyRole.dateRange}</span>
                        </p>
                        <ul className="resume-bullets">
                            {assemblyRole.highlights.map((highlight) => (
                                <li key={highlight}>{highlight}</li>
                            ))}
                        </ul>
                    </section>
                    <section className="resume-projects">
                        <h2>Projects</h2>
                        <p className="resume-projects-context">
                            {resume.projectsContext}
                        </p>
                        {projects.map((project) => (
                            <section
                                className="resume-project"
                                key={project.slug}
                            >
                                <h3>
                                    <Link
                                        href={`https://hultman.dev/work/${project.slug}`}
                                    >
                                        {project.name}
                                    </Link>
                                    <span className="resume-project-discipline">
                                        {' '}
                                        · {project.discipline}
                                    </span>
                                </h3>
                                <p>{project.resume}</p>
                            </section>
                        ))}
                    </section>
                    <h2>Technical skills</h2>
                    <p className="resume-skills">
                        {resume.skills.map((group, index) => (
                            <Fragment key={group.label}>
                                {index === 1 && ' '}
                                {index === 2 && <br />}
                                <strong>{group.label}:</strong>{' '}
                                {group.items.join(', ')}.
                            </Fragment>
                        ))}
                    </p>
                    <h2>Education</h2>
                    <p>
                        <strong>{resume.education.school}</strong> ·{' '}
                        {resume.education.degree}, {resume.education.year}
                        <br />
                        {resume.education.note}
                    </p>
                    <div className="inline-actions">
                        <TextLink href="/work">Selected work</TextLink>
                        <TextLink href="/contact">Get in touch</TextLink>
                    </div>
                </div>
            </div>
        </>
    );
}
