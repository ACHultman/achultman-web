import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import {
    groupedOpenSourceProjects,
    openSourceAnchor,
} from '../../data/openSource';
import { projects } from '../../data/projects';
import { resume } from '../../data/resume';
import { getBaseUrl } from '../../utils/baseUrl';
import {
    MCP_INSTRUCTIONS,
    MCP_PROMPTS,
    MCP_RESOURCES,
    MCP_SERVER_NAME,
    MCP_SERVER_VERSION,
    MCP_TOOLS,
} from './catalog';
import { searchWriting, type Writing, type WritingSummary } from './writing';

// Every tool reads public data and changes nothing.
const annotations = {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
};

const text = (value: string) => ({ type: 'text' as const, text: value });
const failure = (message: string) => ({
    content: [text(message)],
    isError: true as const,
});

const WRITING_UNAVAILABLE =
    'Published articles are temporarily unavailable. Try again in a minute, or read them at';

const projectSummarySchema = z.object({
    slug: z.string(),
    name: z.string(),
    discipline: z.string(),
    status: z.string(),
    description: z.string(),
    technologies: z.array(z.string()),
    url: z.string(),
});
const openSourceSchema = z.object({
    name: z.string(),
    group: z.string().describe('The heading it sits under on hultman.dev/work'),
    meta: z
        .string()
        .describe('Year the work dates from, and what it is built with'),
    description: z.string(),
    repository: z.string(),
    links: z
        .array(z.object({ label: z.string(), url: z.string() }))
        .describe('Where it can be tried, or what backs a claim'),
    url: z.string().describe('Its entry on hultman.dev/work'),
});
const labelled = z.object({ label: z.string(), detail: z.string() });
const titled = z.object({ title: z.string(), body: z.string() });
const writingSummarySchema = z.object({
    kind: z.enum(['article', 'guide']),
    slug: z.string(),
    title: z.string(),
    description: z.string(),
    date: z
        .string()
        .describe('Publication date for articles, last update for guides'),
    tags: z.array(z.string()),
    url: z.string(),
});
const kindSchema = z
    .enum(['article', 'guide'])
    .describe(
        '“article” for posts from hultman.dev/blog, “guide” for the agent-development guides at hultman.dev/guides'
    );

export function createSiteMcpServer(writing: Writing): McpServer {
    const baseUrl = getBaseUrl();
    const projectUrl = (slug: string) => `${baseUrl}/work/${slug}`;
    const projectSummaries = projects.map((project) => ({
        slug: project.slug,
        name: project.name,
        discipline: project.discipline,
        status: project.status,
        description: project.description,
        technologies: project.technologies,
        url: projectUrl(project.slug),
    }));
    // The same entries, in the same order, as the open-source list on /work.
    const openSource = groupedOpenSourceProjects.flatMap(
        ({ title, projects }) =>
            projects.map((project) => ({
                name: project.name,
                group: title,
                meta: project.meta,
                description: project.description,
                repository: project.href,
                links: [project.evidence, project.site].flatMap((link) =>
                    link ? [{ label: link.label, url: link.href }] : []
                ),
                url: `${baseUrl}/work#${openSourceAnchor(project.name)}`,
            }))
    );
    const resumeData = {
        name: resume.name,
        headline: resume.headline,
        url: `${baseUrl}/resume`,
        pdfUrl: `${baseUrl}${resume.pdfPath}`,
        links: resume.links.map(({ href }) => href),
        experience: resume.experience,
        projectsContext: resume.projectsContext,
        projects: projects.map((project) => ({
            name: project.name,
            discipline: project.discipline,
            summary: project.resume,
            url: projectUrl(project.slug),
        })),
        skills: resume.skills,
        education: resume.education,
    };
    const resumeMarkdown = [
        `# ${resume.name}`,
        resume.headline,
        resumeData.links.join(' · '),
        '## Experience',
        ...resume.experience.flatMap((role) => [
            `### ${role.organization}\n${role.title} · ${role.dateRange}`,
            ...(role.context ? [role.context] : []),
            role.highlights.map((item) => `- ${item}`).join('\n'),
        ]),
        `## Projects\n${resume.projectsContext}`,
        resumeData.projects
            .map(
                (project) =>
                    `- [${project.name}](${project.url}) · ${project.discipline}: ${project.summary}`
            )
            .join('\n'),
        '## Technical skills',
        resume.skills
            .map((group) => `- ${group.label}: ${group.items.join(', ')}`)
            .join('\n'),
        '## Education',
        `${resume.education.school} · ${resume.education.degree}, ${resume.education.year}. ${resume.education.note}`,
        `PDF: ${resumeData.pdfUrl}`,
    ].join('\n\n');
    const contact = {
        contactForm: `${baseUrl}/contact`,
        profiles: resume.links
            .map(({ href }) => href)
            .filter((href) => !href.startsWith(baseUrl)),
        canSendMessages: false,
        note: 'Adam reads every message himself. A few lines about a role, a project, or something you read is enough. No pitch deck required. He does not publish an email address, so the form is the way in.',
    };

    const server = new McpServer(
        {
            name: MCP_SERVER_NAME,
            title: 'Adam Hultman',
            version: MCP_SERVER_VERSION,
            websiteUrl: `${baseUrl}/mcp`,
        },
        {
            instructions: MCP_INSTRUCTIONS,
            // Nothing changes within a request, so there is nothing to subscribe to.
            capabilities: {
                tools: { listChanged: false },
                resources: { listChanged: false },
                prompts: { listChanged: false },
            },
            maxToolInputElements: 32,
        }
    );

    server.registerTool(
        'list_projects',
        {
            ...MCP_TOOLS.list_projects,
            outputSchema: z.object({
                projects: z.array(projectSummarySchema),
                openSource: z.array(openSourceSchema),
            }),
            annotations,
        },
        async () => ({
            content: [
                text(
                    [
                        '## Independent projects',
                        projectSummaries
                            .map(
                                (project) =>
                                    `- ${project.name} (${project.slug}) · ${project.discipline} · ${project.status}\n  ${project.description}\n  ${project.url}`
                            )
                            .join('\n'),
                        ...groupedOpenSourceProjects.map(
                            ({ title }) =>
                                `## Open source: ${title}\n\n${openSource
                                    .filter(({ group }) => group === title)
                                    .map((project) =>
                                        [
                                            `- ${project.name} · ${project.meta}`,
                                            `  ${project.description}`,
                                            `  ${project.repository}`,
                                            ...project.links.map(
                                                (link) =>
                                                    `  ${link.label}: ${link.url}`
                                            ),
                                        ].join('\n')
                                    )
                                    .join('\n')}`
                        ),
                    ].join('\n\n')
                ),
            ],
            structuredContent: { projects: projectSummaries, openSource },
        })
    );

    server.registerTool(
        'get_project',
        {
            ...MCP_TOOLS.get_project,
            inputSchema: z.object({
                slug: z
                    .string()
                    .trim()
                    .min(1)
                    .max(80)
                    .describe(
                        `Project slug or name. Known slugs: ${projects.map(({ slug }) => slug).join(', ')}`
                    ),
            }),
            outputSchema: projectSummarySchema.extend({
                role: z.string(),
                question: z.string(),
                introduction: z.string(),
                steps: z.array(labelled),
                sections: z.array(titled),
                currentState: z.string(),
                nextStep: z.string(),
            }),
            annotations,
        },
        async ({ slug }) => {
            const wanted = slug.toLowerCase();
            const project = projects.find(
                (item) =>
                    item.slug === wanted || item.name.toLowerCase() === wanted
            );
            const summary = projectSummaries.find(
                (item) => item.slug === project?.slug
            );
            if (!project || !summary)
                return failure(
                    `No project called “${slug}”. Known slugs: ${projects.map((item) => item.slug).join(', ')}.`
                );
            return {
                content: [
                    text(
                        [
                            `# ${project.name}`,
                            `${project.discipline} · ${project.status} · ${project.role}`,
                            `Technologies: ${project.technologies.join(', ')}`,
                            `## ${project.question}`,
                            project.introduction,
                            project.steps
                                .map(
                                    (step, index) =>
                                        `${index + 1}. ${step.label}: ${step.detail}`
                                )
                                .join('\n'),
                            ...project.sections.map(
                                (section) =>
                                    `## ${section.title}\n\n${section.body}`
                            ),
                            `## Current state\n\n${project.currentState}`,
                            `## Next step\n\n${project.nextStep}`,
                            summary.url,
                        ].join('\n\n')
                    ),
                ],
                structuredContent: {
                    ...summary,
                    role: project.role,
                    question: project.question,
                    introduction: project.introduction,
                    steps: project.steps,
                    sections: project.sections,
                    currentState: project.currentState,
                    nextStep: project.nextStep,
                },
            };
        }
    );

    server.registerTool(
        'get_resume',
        {
            ...MCP_TOOLS.get_resume,
            outputSchema: z.object({
                name: z.string(),
                headline: z.string(),
                url: z.string(),
                pdfUrl: z.string(),
                links: z.array(z.string()),
                experience: z.array(
                    z.object({
                        organization: z.string(),
                        title: z.string(),
                        dateRange: z.string(),
                        context: z.string().optional(),
                        highlights: z.array(z.string()),
                    })
                ),
                projectsContext: z.string(),
                projects: z.array(
                    z.object({
                        name: z.string(),
                        discipline: z.string(),
                        summary: z.string(),
                        url: z.string(),
                    })
                ),
                skills: z.array(
                    z.object({ label: z.string(), items: z.array(z.string()) })
                ),
                education: z.object({
                    school: z.string(),
                    degree: z.string(),
                    year: z.number(),
                    note: z.string(),
                }),
            }),
            annotations,
        },
        async () => ({
            content: [text(resumeMarkdown)],
            structuredContent: resumeData,
        })
    );

    server.registerTool(
        'search_writing',
        {
            ...MCP_TOOLS.search_writing,
            inputSchema: z.object({
                query: z
                    .string()
                    .trim()
                    .max(200)
                    .optional()
                    .describe(
                        'Keywords, for example “react performance” or “agents”. Omit to list everything.'
                    ),
                tag: z
                    .string()
                    .trim()
                    .min(1)
                    .max(60)
                    .optional()
                    .describe('Only articles with this exact tag'),
                kind: kindSchema.optional(),
                limit: z
                    .number()
                    .int()
                    .min(1)
                    .max(25)
                    .default(10)
                    .describe('Maximum results to return'),
            }),
            outputSchema: z.object({
                total: z.number().describe('Matches before the limit'),
                results: z.array(writingSummarySchema),
                warning: z.string().optional(),
            }),
            annotations,
        },
        async ({ query, tag, kind, limit }) => {
            const items: WritingSummary[] =
                kind === 'article' ? [] : [...writing.guides];
            let warning: string | undefined;
            if (kind !== 'guide') {
                try {
                    items.push(...(await writing.articles()));
                } catch (error) {
                    console.error('MCP article listing failed:', error);
                    warning = `${WRITING_UNAVAILABLE} ${baseUrl}/blog. Guides are still listed.`;
                    if (kind === 'article')
                        return failure(
                            `${WRITING_UNAVAILABLE} ${baseUrl}/blog.`
                        );
                }
            }
            const matches = searchWriting(items, query, tag);
            const results = matches.slice(0, limit);
            return {
                content: [
                    text(
                        [
                            results.length
                                ? results
                                      .map(
                                          (item) =>
                                              `- ${item.title} (${item.kind}, ${item.date}, slug: ${item.slug})\n  ${item.description}\n  ${item.url}`
                                      )
                                      .join('\n')
                                : 'Nothing published matches that. Try fewer keywords, or omit the query to list everything.',
                            matches.length > results.length
                                ? `Showing ${results.length} of ${matches.length}.`
                                : '',
                            warning ?? '',
                        ]
                            .filter(Boolean)
                            .join('\n\n')
                    ),
                ],
                structuredContent: {
                    total: matches.length,
                    results,
                    ...(warning ? { warning } : {}),
                },
            };
        }
    );

    server.registerTool(
        'get_article',
        {
            ...MCP_TOOLS.get_article,
            inputSchema: z.object({
                slug: z
                    .string()
                    .trim()
                    .min(1)
                    .max(200)
                    .regex(
                        /^[a-z0-9-]+$/i,
                        'Slugs use letters, digits, and hyphens'
                    )
                    .describe('The slug from search_writing'),
                kind: kindSchema.optional(),
            }),
            outputSchema: writingSummarySchema.extend({
                readingTimeMinutes: z.number(),
                markdown: z.string(),
                truncated: z
                    .boolean()
                    .describe('True when the body was cut at the size limit'),
            }),
            annotations,
        },
        async ({ slug, kind }) => {
            let document = kind === 'article' ? undefined : writing.guide(slug);
            if (!document && kind !== 'guide') {
                try {
                    document = await writing.article(slug);
                } catch (error) {
                    console.error('MCP article read failed:', error);
                    return failure(`${WRITING_UNAVAILABLE} ${baseUrl}/blog.`);
                }
            }
            if (!document)
                return failure(
                    `Nothing published has the slug “${slug}”. Use search_writing to find one.`
                );
            return {
                content: [
                    text(
                        [
                            `# ${document.title}`,
                            `${document.kind === 'guide' ? 'Updated' : 'Published'} ${document.date} · ${document.readingTimeMinutes} min read · ${document.url}`,
                            document.markdown,
                            document.truncated
                                ? `[Cut at the size limit. The rest is at ${document.url}]`
                                : '',
                        ]
                            .filter(Boolean)
                            .join('\n\n')
                    ),
                ],
                structuredContent: document,
            };
        }
    );

    server.registerTool(
        'how_to_reach_adam',
        {
            ...MCP_TOOLS.how_to_reach_adam,
            outputSchema: z.object({
                contactForm: z.string(),
                profiles: z.array(z.string()),
                canSendMessages: z.boolean(),
                note: z.string(),
            }),
            annotations,
        },
        async () => ({
            content: [
                text(
                    [
                        `Contact form: ${contact.contactForm}`,
                        ...contact.profiles,
                        contact.note,
                        'This server is read-only and cannot send a message for you.',
                    ].join('\n')
                ),
            ],
            structuredContent: contact,
        })
    );

    const { uri: resumeUri, ...resumeResource } = MCP_RESOURCES.resume;
    server.registerResource(
        'resume',
        resumeUri,
        resumeResource,
        async (uri) => ({
            contents: [
                {
                    uri: uri.href,
                    mimeType: resumeResource.mimeType,
                    text: resumeMarkdown,
                },
            ],
        })
    );

    server.registerPrompt(
        'evaluate_fit',
        {
            ...MCP_PROMPTS.evaluate_fit,
            argsSchema: z.object({
                role: z
                    .string()
                    .trim()
                    .min(1)
                    .max(8000)
                    .describe(
                        'The role or job description to evaluate against'
                    ),
            }),
        },
        ({ role }) => ({
            messages: [
                {
                    role: 'user' as const,
                    content: text(
                        [
                            'Evaluate how well Adam Hultman fits the role below.',
                            'Call get_resume and list_projects first. Use get_project and search_writing where a requirement needs more evidence.',
                            'For each main requirement, cite what supports it with its hultman.dev URL, or say plainly that nothing published covers it. List the gaps in their own section. Do not fill them with guesses, and keep the adjectives to a minimum.',
                            `Role:\n${role}`,
                        ].join('\n\n')
                    ),
                },
            ],
        })
    );

    return server;
}
