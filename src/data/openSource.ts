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
// default branch today: unmerged work on other branches stays out until it
// lands. Star counts go stale, so any figure carries its date.
export const openSourceProjects: OpenSourceProject[] = [
    {
        name: 'wanderlust',
        href: 'https://github.com/ACHultman/wanderlust',
        meta: '2023 · TypeScript, Next.js · 60 stars as of December 2026',
        description:
            'A recreation of OpenAI’s DevDay Wanderlust demo: you chat with an assistant and it moves the map. I built it on the Assistants API in 2023. That API was retired in 2026, so the backend now runs on the Responses API, and the same two map tools are available over MCP.',
        visible: true,
    },
    {
        name: 'pr-qa-copilot',
        href: 'https://github.com/ACHultman/pr-qa-copilot',
        meta: '2026 · JavaScript · GitHub Action, MCP server',
        description:
            'A GitHub Action that finds a pull request’s preview deployment, runs browser journeys and runtime checks against it, and leaves the result as one comment on the PR. An MCP server lets a coding agent run the same checks itself. I tried it on this site first.',
        visible: true,
        evidence: {
            label: 'See it set up on this site',
            href: 'https://github.com/ACHultman/achultman-web/pull/131',
        },
    },
    {
        name: 'mcp-pedant',
        href: 'https://github.com/ACHultman/mcp-pedant',
        meta: '2026 · TypeScript · CLI, GitHub Action, MCP server',
        description:
            'A reviewer for MCP servers. It connects as a client, reads what the server declares, probes it without calling anything that could change state, and reports findings that each cite the spec or say plainly that they are my opinion. It calls no model.',
        visible: true,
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
        meta: '2022, rebuilt 2026 · TypeScript · MCP server',
        description:
            'Give it a domain, IP address, email address, or URL and it finds the registrar, hosting network, and abuse contacts over RDAP, then lays out a report for the abuse desk. It began as a shell script for University of Victoria coursework, which is still in the repository.',
        visible: true,
    },
    {
        name: 'too-loud',
        href: 'https://github.com/ACHultman/too-loud',
        meta: '2026 · TypeScript · MCP server',
        description:
            'Measures a file’s loudness and true peak to ITU-R BS.1770, checked against the EBU’s synthetic conformance cases, and works out noise dose under the NIOSH and OSHA rules. It keeps digital level and sound pressure at the ear apart unless you supply a calibration.',
        visible: true,
    },
    {
        name: 'make-the-ferry',
        href: 'https://github.com/ACHultman/make-the-ferry',
        meta: '2026 · TypeScript · MCP server',
        description:
            'BC ferry schedules, and the time you have to leave the house to make a sailing. It reads the published schedule feed and says in every answer that it cannot see delays, cancellations, or how full a sailing is. Not affiliated with BC Ferries.',
        visible: true,
    },
    {
        name: 'earbud',
        href: 'https://github.com/ACHultman/earbud',
        meta: '2026 · C++, JUCE · VST3, AU',
        description:
            'A hearing-safety plugin for DAWs: an SPL meter with headphone calibration and cumulative noise-dose tracking against the NIOSH standard. It is a prototype, licensed AGPL-3.0.',
        visible: true,
    },
];

export const visibleOpenSourceProjects = openSourceProjects.filter(
    ({ visible }) => visible
);
