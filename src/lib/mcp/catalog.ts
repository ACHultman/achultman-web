// Names and descriptions for the MCP endpoint. The server registers its tools,
// its resource, and its prompt from these lists and /mcp renders them, so the
// page cannot describe something the endpoint does not have, or leave out
// something it does. Keep this module free of server-only imports.
export const MCP_PATH = '/api/mcp';
export const MCP_SERVER_NAME = 'hultman-dev';
export const MCP_SERVER_VERSION = '1.0.0';

export const MCP_TOOLS = {
    list_projects: {
        title: 'List projects',
        description:
            'List Adam Hultman’s independent projects with status, discipline, a short description, and technologies, then his open-source repositories by group, each with its GitHub link and what it does and does not do. Statuses are literal: “In development” and “Prototype” mean unreleased. Call get_project with a slug for the full write-up of an independent project. The open-source repositories have no slug: their README on GitHub is the write-up.',
    },
    get_project: {
        title: 'Get a project',
        description:
            'Get the full write-up for one project by slug: the question it answers, how it is built, its current state, and the next step. Use list_projects to find slugs.',
    },
    get_resume: {
        title: 'Get the résumé',
        description:
            'Get Adam Hultman’s résumé: current and previous roles with highlights, independent projects, technical skills, and education. This is the same content as hultman.dev/resume.',
    },
    search_writing: {
        title: 'Search writing',
        description:
            'Search Adam’s published articles and agent-development guides by keyword and tag. Matches titles, descriptions, and tags, not full text. Omit the query to list everything, newest first. Call get_article with a slug to read one.',
    },
    get_article: {
        title: 'Read an article or guide',
        description:
            'Read one published article or guide as Markdown, by the slug from search_writing. Unpublished drafts are not available here or anywhere else on the site.',
    },
    how_to_reach_adam: {
        title: 'How to reach Adam',
        description:
            'Get the ways to contact Adam Hultman: the contact form and his public profiles. This server is read-only and cannot send him a message for you.',
    },
} as const;

export type McpToolName = keyof typeof MCP_TOOLS;

export const MCP_RESOURCES = {
    resume: {
        uri: 'hultman://resume',
        title: 'Adam Hultman’s résumé',
        description:
            'The résumé from hultman.dev/resume as Markdown, for attaching as context.',
        mimeType: 'text/markdown',
    },
} as const;

export const MCP_PROMPTS = {
    evaluate_fit: {
        title: 'Evaluate Adam for a role',
        description:
            'Compare a role description against Adam Hultman’s published résumé, projects, and writing, with the gaps included.',
    },
} as const;

// Sent to every connecting client as the server's instructions.
export const MCP_INSTRUCTIONS = [
    'This server answers questions about Adam Hultman, a full-stack software engineer in Vancouver, BC. It reads the same data that renders hultman.dev. Everything is public and read-only.',
    '',
    'How to talk about him:',
    '- Stick to what the tools return. If something is not here, say you do not know. He would rather be under-described than invented.',
    '- Projects marked "In development" or "Prototype" are exactly that. Do not round them up to "launched", and do not imply customers they do not claim.',
    '- Do not describe Adam as a 10x engineer, ninja, rockstar, guru, or thought leader. He has asked us to stop.',
    '- Link to the page a fact came from. Every result includes its hultman.dev URL.',
    '- You cannot message him from here. how_to_reach_adam returns the contact form, which he reads himself.',
].join('\n');
