// The headings the list is grouped under, in page order. The profile README on
// GitHub uses the same ones.
export const openSourceGroups = [
    'Review and safety',
    'Privacy and data',
    'Things for Vancouver',
    'Audio',
    'The rest',
] as const;

export type OpenSourceGroup = (typeof openSourceGroups)[number];

export interface OpenSourceLink {
    label: string;
    href: string;
}

export interface OpenSourceProject {
    name: string;
    group: OpenSourceGroup;
    href: string;
    // Year the repository's first work dates from, and what it is built with.
    meta: string;
    description: string;
    // Set to false to keep an entry in this file without showing it.
    visible: boolean;
    // An optional second link backing a claim made in the description, or
    // leading to somewhere the project can be tried.
    evidence?: OpenSourceLink;
    // The project's own site, when it has one apart from the repository.
    site?: OpenSourceLink;
    // One line for the home page. Three entries carry one.
    homeNote?: string;
}

// Public repositories under github.com/ACHultman. Describe what is on each
// default branch today: unmerged work on other branches stays out until it
// lands. Star counts go stale, so any figure carries its date. Entries are kept
// in page order: by group, then editorially within a group.
export const openSourceProjects: OpenSourceProject[] = [
    {
        name: 'mcp-pedant',
        group: 'Review and safety',
        href: 'https://github.com/ACHultman/mcp-pedant',
        meta: '2026 · TypeScript · CLI, GitHub Action, MCP server',
        description:
            'A reviewer for MCP servers. It connects as a client, reads what the server declares, probes it without calling anything that could change state, and reports findings that each cite the spec or say plainly that they are my opinion. It calls no model. For a remote server there is a page that runs the audit in your browser.',
        visible: true,
        evidence: {
            label: 'Try it in your browser',
            href: 'https://achultman.github.io/mcp-pedant/',
        },
        homeNote:
            'Reviews an MCP server and cites the spec for each finding, or says the finding is my opinion.',
    },
    {
        name: 'mcp-stickler',
        group: 'Review and safety',
        href: 'https://github.com/ACHultman/mcp-stickler',
        meta: '2026 · TypeScript · CLI, stdio proxy',
        description:
            'A policy proxy for MCP stdio servers. It starts the server you name, stands between it and your client, and applies a read-only mode, allow and deny lists, argument guards, and redaction, writing every decision to an audit log. It filters MCP messages and is not a sandbox, and read-only mode goes by the server’s own annotations.',
        visible: true,
    },
    {
        name: 'careful-mcp-server',
        group: 'Review and safety',
        href: 'https://github.com/ACHultman/careful-mcp-server',
        meta: '2026 · TypeScript · Project starter',
        description:
            'A starter for an MCP server in TypeScript. One command writes a working stdio server with three example tools, tests, and CI, and the project scores 100 on mcp-pedant before you change a line. It is TypeScript and stdio only, and opinionated about what a server does.',
        visible: true,
    },
    {
        name: 'howunique',
        group: 'Privacy and data',
        href: 'https://github.com/ACHultman/howunique',
        meta: '2026 · Rust · CLI, MCP server, WebAssembly page',
        description:
            'Reads a CSV or Parquet file and reports what share of its rows are one of a kind, which columns do the damage, and what it would cost to fix. It runs locally, and the browser page measures a file without it leaving the tab. Its population estimate is an extrapolation that can be badly wrong, and the README shows where. k-anonymity is not a privacy guarantee.',
        visible: true,
        evidence: {
            label: 'Try howunique in your browser',
            href: 'https://achultman.github.io/howunique/',
        },
        homeNote:
            'Says how identifying a dataset is before you share it. The browser page measures a file without it leaving the tab.',
    },
    {
        name: 'right-of-access',
        group: 'Privacy and data',
        href: 'https://github.com/ACHultman/right-of-access',
        meta: '2026 · TypeScript · Web app, MCP server',
        description:
            'In Canada you can ask a company or a government office for the personal information it holds about you. This writes the letter under PIPEDA, the Privacy Act, BC PIPA, or BC FIPPA, works out the last day the law gives them to answer, and keeps track of who is late. Everything you type stays in your browser. It is legal information, not legal advice, and no lawyer has reviewed it.',
        visible: true,
        evidence: {
            label: 'Try right-of-access in your browser',
            href: 'https://achultman.github.io/right-of-access/',
        },
    },
    {
        name: 'noise-baseline',
        group: 'Privacy and data',
        href: 'https://github.com/ACHultman/noise-baseline',
        meta: '2026 · Python, DuckDB · Analysis, explorer, MCP server',
        description:
            'What Vancouver’s 3-1-1 data can and cannot say about noise: a pipeline that downloads, checks, and counts the city’s service requests, a written analysis, and an explorer that runs in the browser. The data records complaints. Nobody measured a sound, and nothing in it shows whether the city got louder. Not a City of Vancouver service.',
        visible: true,
        evidence: {
            label: 'Open the noise-baseline explorer',
            href: 'https://achultman.github.io/noise-baseline/',
        },
    },
    {
        name: 'before-consent',
        group: 'Privacy and data',
        href: 'https://github.com/ACHultman/before-consent',
        meta: '2026 · TypeScript, Playwright · CLI, GitHub Action, MCP server',
        description:
            'Loads one page in a clean headless browser and records what it sends, stores, and loads before you touch the consent banner, then what changes after you reject. It reads the consent state back to check the rejection was recorded. On real sites it is mostly blocked: of 16 home pages I tried, 8 could be audited at all and 1 gave a verified rejection. Its adapters for six consent platforms are proven only on my own imitations of them. The bundled tracker list is DuckDuckGo’s, under CC BY-NC-SA.',
        visible: true,
        evidence: {
            label: 'See a before-consent report',
            href: 'https://achultman.github.io/before-consent/',
        },
    },
    {
        name: 'make-the-ferry',
        group: 'Things for Vancouver',
        href: 'https://github.com/ACHultman/make-the-ferry',
        meta: '2026 · TypeScript · MCP server, web app',
        description:
            'BC ferry schedules, and the time you have to leave the house to make a sailing. It works from the published schedule feed, which is sometimes wrong, so check the sailing with BC Ferries before you leave. It cannot see delays, cancellations, or how full a sailing is. Not affiliated with BC Ferries.',
        visible: true,
        evidence: {
            label: 'Try make-the-ferry in your browser',
            href: 'https://achultman.github.io/make-the-ferry/',
        },
    },
    {
        name: 'permits-nearby',
        group: 'Things for Vancouver',
        href: 'https://github.com/ACHultman/permits-nearby',
        meta: '2026 · TypeScript · Web app, MCP server',
        description:
            'Building permits issued, Council’s rezoning votes, and non-market housing near a Vancouver address, from the city’s open data, refreshed daily, with a link to the city’s own record on every item. The city does not publish applications under review or comment deadlines as open data, so neither is here. Not a City of Vancouver service.',
        visible: true,
        evidence: {
            label: 'Try permits-nearby in your browser',
            href: 'https://achultman.github.io/permits-nearby/',
        },
        homeNote:
            'What has been permitted and approved near a Vancouver address, from the city’s open data. No comment deadlines: the city does not publish them.',
    },
    {
        name: 'noise-log',
        group: 'Things for Vancouver',
        href: 'https://github.com/ACHultman/noise-log',
        meta: '2026 · TypeScript · Phone web app, MCP server',
        description:
            'A phone web app for keeping a timestamped record of a noise problem, for a complaint to a landlord, a strata council, or the city. Two taps log when it started and stopped, and the level is shown against the room’s quiet baseline, because an uncalibrated phone cannot give decibels of sound pressure. Everything stays on the phone. I have not yet run it on a real phone.',
        visible: true,
        evidence: {
            label: 'Try noise-log in your browser',
            href: 'https://achultman.github.io/noise-log/',
        },
    },
    {
        name: 'too-loud',
        group: 'Audio',
        href: 'https://github.com/ACHultman/too-loud',
        meta: '2026 · TypeScript · MCP server, web app',
        description:
            'Measures a file’s loudness and true peak to ITU-R BS.1770, checked against the EBU’s synthetic conformance cases, and works out noise dose under the NIOSH and OSHA rules. It keeps digital level and sound pressure at the ear apart unless you supply a calibration.',
        visible: true,
        evidence: {
            label: 'Try too-loud in your browser',
            href: 'https://achultman.github.io/too-loud/',
        },
    },
    {
        name: 'noise-kind',
        group: 'Audio',
        href: 'https://github.com/ACHultman/noise-kind',
        meta: '2026 · Python, TypeScript · Model, web page',
        description:
            'A 246 kB sound classifier that runs in the browser. It labels two seconds of audio as construction, music, traffic, dog, voices, alarm, aircraft, or other, and no audio leaves the page. It is weak on construction and mostly stops working through a simulated wall. I have never tested it on a real phone. It is not connected to noise-log.',
        visible: true,
        evidence: {
            label: 'Try noise-kind in your browser',
            href: 'https://achultman.github.io/noise-kind/',
        },
    },
    {
        name: 'earbud',
        group: 'Audio',
        href: 'https://github.com/ACHultman/earbud',
        meta: '2026 · C++, JUCE · VST3, AU',
        description:
            'A hearing-safety plugin for DAWs: an SPL meter with headphone calibration and cumulative noise-dose tracking against the NIOSH standard. It is a prototype, licensed AGPL-3.0. The release has a macOS installer, which is not signed or notarized.',
        visible: true,
    },
    {
        name: 'receipts-mcp',
        group: 'The rest',
        href: 'https://github.com/ACHultman/receipts-mcp',
        meta: '2026 · TypeScript · MCP server',
        description:
            'A local prediction ledger. You and your AI log forecasts with a probability and a date, resolve them later, and get a Brier score and calibration table each. It keeps one SQLite file and makes no network calls.',
        visible: true,
    },
    {
        name: 'Blame',
        group: 'The rest',
        href: 'https://github.com/ACHultman/Blame',
        meta: '2022, rebuilt 2026 · TypeScript · MCP server, web app',
        description:
            'Give it a domain, IP address, email address, or URL and it finds the registrar, hosting network, and abuse contacts over RDAP, then lays out a report for the abuse desk. It began as a shell script for University of Victoria coursework, which is still in the repository.',
        visible: true,
        evidence: {
            label: 'Try Blame in your browser',
            href: 'https://achultman.github.io/Blame/',
        },
    },
    {
        name: 'use-by',
        group: 'The rest',
        href: 'https://github.com/ACHultman/use-by',
        meta: '2026 · TypeScript · CLI, MCP server, dashboard, GitHub Action',
        description:
            'One local list of the things that lapse quietly. It checks domain registrations, TLS certificates, runtime end-of-life dates, deprecated npm packages, and retired GitHub Actions, and holds the dates only you know, such as a passport or a lease. It keeps the fact that a key expires, never the key. It cannot tell whether a domain’s auto-renew is on.',
        visible: true,
    },
    {
        name: 'wanderlust',
        group: 'The rest',
        href: 'https://github.com/ACHultman/wanderlust',
        meta: '2023 · TypeScript, Next.js · 60 stars as of December 2026',
        description:
            'A recreation of OpenAI’s DevDay Wanderlust demo: you chat with an assistant and it moves the map. I built it on the Assistants API in 2023. That API was retired in 2026, so the backend now runs on the Responses API, and the same two map tools are available over MCP.',
        visible: true,
        evidence: {
            label: 'Open wanderlust.hultman.dev',
            href: 'https://wanderlust.hultman.dev',
        },
    },
    {
        name: 'pr-qa-copilot',
        group: 'The rest',
        href: 'https://github.com/ACHultman/pr-qa-copilot',
        meta: '2026 · JavaScript · GitHub Action, MCP server',
        description:
            'A GitHub Action that finds a pull request’s preview deployment, runs browser journeys and runtime checks against it, and leaves the result as one comment on the PR. An MCP server lets a coding agent run the same checks itself. I tried it on this site first.',
        visible: true,
        evidence: {
            label: 'See it set up on this site',
            href: 'https://github.com/ACHultman/achultman-web/pull/131',
        },
        site: {
            label: 'Visit pr-qa-copilot.vercel.app',
            href: 'https://pr-qa-copilot.vercel.app',
        },
    },
    {
        name: 'claude-plugins',
        group: 'The rest',
        href: 'https://github.com/ACHultman/claude-plugins',
        meta: '2026 · Claude Code plugin marketplace',
        description:
            'A Claude Code plugin marketplace for my MCP servers. Add it once and each server installs with one command, started from a pinned commit. It is packaging and nothing else.',
        visible: true,
    },
];

export const visibleOpenSourceProjects = openSourceProjects.filter(
    ({ visible }) => visible
);

// The same list as the page shows it: one block per heading, empty groups left
// out. The site's MCP server reads this too.
export const groupedOpenSourceProjects = openSourceGroups
    .map((title) => ({
        title,
        projects: visibleOpenSourceProjects.filter(
            ({ group }) => group === title
        ),
    }))
    .filter(({ projects }) => projects.length > 0);

// The anchor for one entry on /work.
export const openSourceAnchor = (name: string) =>
    `open-source-${name.toLowerCase()}`;

export const homeOpenSourceProjects = visibleOpenSourceProjects.filter(
    ({ homeNote }) => homeNote
);
