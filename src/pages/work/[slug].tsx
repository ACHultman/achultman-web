import type {
    GetStaticPaths,
    GetStaticProps,
    InferGetStaticPropsType,
} from 'next';
import {
    ContactClose,
    EditorialMasthead,
    LedgerIndex,
    PageSeo,
    TextLink,
} from '@components/Editorial';
import ProductDemo from '@components/Home/ProductDemo';
import ProjectFlow from '@components/ProjectFlow';
import { projects, type Project } from '../../data/projects';

export const getStaticPaths: GetStaticPaths = async () => ({
    paths: projects.map(({ slug }) => ({ params: { slug } })),
    fallback: false,
});

export const getStaticProps: GetStaticProps<
    { project: Project },
    { slug: string }
> = async ({ params }) => {
    const project = projects.find(({ slug }) => slug === params?.slug);
    if (!project) return { notFound: true };
    return { props: { project } };
};

export default function ProjectPage({
    project,
}: InferGetStaticPropsType<typeof getStaticProps>) {
    return (
        <>
            <PageSeo
                title={project.name}
                description={project.description}
                path={`/work/${project.slug}`}
            />
            <article className="page-container project-page">
                <EditorialMasthead>
                    <TextLink href="/work#perspective-labs">
                        All independent work
                    </TextLink>
                    <p className="eyebrow">
                        Perspective Labs Inc. · {project.discipline}
                    </p>
                    <h1>{project.name}</h1>
                    <p className="intro-copy">{project.description}</p>
                    <p className="project-status">{project.status}</p>
                </EditorialMasthead>
                <div className="project-demo paper-mat">
                    <ProductDemo slug={project.slug} />
                </div>
                <ProjectFlow project={project} />
                <div className="project-story">
                    <aside
                        className="project-facts"
                        aria-label="Project details"
                    >
                        <dl>
                            <div>
                                <dt>My role</dt>
                                <dd>{project.role}</dd>
                            </div>
                            <div>
                                <dt>Built with</dt>
                                <dd>{project.technologies.join(' · ')}</dd>
                            </div>
                        </dl>
                        <TextLink href="/contact">
                            Ask me about this project
                        </TextLink>
                    </aside>
                    <div className="project-narrative">
                        <section>
                            <LedgerIndex>01</LedgerIndex>
                            <h2>{project.question}</h2>
                            <p>{project.introduction}</p>
                        </section>
                        {project.sections.map((section, index) => (
                            <section key={section.title}>
                                <LedgerIndex>
                                    {String(index + 2).padStart(2, '0')}
                                </LedgerIndex>
                                <h2>{section.title}</h2>
                                <p>{section.body}</p>
                            </section>
                        ))}
                        <section className="project-stage">
                            <LedgerIndex>
                                {String(project.sections.length + 2).padStart(
                                    2,
                                    '0'
                                )}
                            </LedgerIndex>
                            <h2>Where I am with it</h2>
                            <p>{project.currentState}</p>
                            <h3>What I’m working toward</h3>
                            <p>{project.nextStep}</p>
                        </section>
                    </div>
                </div>
                <nav
                    className="related-projects"
                    aria-label="More independent work"
                >
                    {projects
                        .filter(({ slug }) => slug !== project.slug)
                        .map((other) => (
                            <TextLink
                                key={other.slug}
                                href={`/work/${other.slug}`}
                            >
                                {other.name}
                            </TextLink>
                        ))}
                </nav>
            </article>
            <ContactClose />
        </>
    );
}
