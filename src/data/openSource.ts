export interface OpenSourceProject {
    name: string;
    href: string;
    // Year the repository's first work dates from, and what it is built with.
    meta: string;
    description: string;
    // Set to false to keep an entry in this file without showing it.
    visible: boolean;
    // An optional second link backing a claim made in the description.
    evidence?: { label: string; href: string };
}

// Public repositories under github.com/ACHultman. Describe what is on each
// default branch today: unmerged rewrites and work on other branches stay out
// until they land. Star counts go stale, so any figure carries its date.
export const openSourceProjects: OpenSourceProject[] = [
    {
        name: 'wanderlust',
        href: 'https://github.com/ACHultman/wanderlust',
        meta: '2023 · TypeScript, Next.js · 60 stars as of December 2026',
        description:
            'A recreation of OpenAI’s DevDay Wanderlust demo: you chat with an assistant and it moves the map. I built it on the Assistants API in November 2023.',
        visible: true,
    },
    {
        name: 'pr-qa-copilot',
        href: 'https://github.com/ACHultman/pr-qa-copilot',
        meta: '2026 · TypeScript · GitHub Action',
        description:
            'A GitHub Action that finds a pull request’s preview deployment, runs browser journeys and runtime checks against it, and leaves the result as one comment on the PR. I tried it on this site first.',
        visible: true,
        evidence: {
            label: 'See it set up on this site',
            href: 'https://github.com/ACHultman/achultman-web/pull/131',
        },
    },
    {
        name: 'receipts-mcp',
        href: 'https://github.com/ACHultman/receipts-mcp',
        meta: '2026 · TypeScript · MCP server',
        description:
            'A local prediction ledger. You and your AI log forecasts with a probability and a date, resolve them later, and get a Brier score and calibration table each. It keeps one SQLite file and makes no network calls.',
        visible: true,
    },
    {
        name: 'Blame',
        href: 'https://github.com/ACHultman/Blame',
        meta: '2022 · Shell',
        description:
            'A shell script, written as University of Victoria coursework, that looks up abuse and admin contacts for a domain, email address, or IP address using dig and whois.',
        visible: true,
    },
];

export const visibleOpenSourceProjects = openSourceProjects.filter(
    ({ visible }) => visible
);
