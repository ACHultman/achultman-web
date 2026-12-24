import type { Guide } from './types';

export const agenticAgile: Guide = {
    slug: 'agentic-agile',
    title: 'Proof-driven delivery: agile for AI agents',
    description:
        'An agile method for teams building with coding agents: small verifiable slices, review-bound WIP limits, proof of work, and a retro that improves the harness.',
    takeaway:
        'Agents make code cheap to produce. Plan around the scarce part: deciding what to build and believing that it works.',
    updated: '2026-12-24',
    sections: [
        {
            id: 'why',
            title: 'Why the old loop strains',
            blocks: [
                {
                    type: 'text',
                    text: 'Sprint planning, story points, and daily stand-ups assume implementation is the slow step. With coding agents, a branch can appear in an afternoon, and the queue moves to scoping, review, and release. Speeding up the first step without changing the others produces a pile of plausible, unmerged work.',
                },
                {
                    type: 'text',
                    text: 'What follows is a working method, not an industry standard. It keeps the useful parts of agile (small batches, fast feedback, a team that changes its own process) and moves the planning effort to where the constraint now is. Start with it, then change what your team’s evidence says to change.',
                },
            ],
        },
        {
            id: 'roles',
            title: 'Three responsibilities, not three job titles',
            blocks: [
                {
                    type: 'table',
                    head: ['Responsibility', 'Owns', 'Cannot delegate'],
                    rows: [
                        [
                            'Intent',
                            'The problem, the outcome, and what is out of scope',
                            'Which trade-off is acceptable',
                        ],
                        [
                            'Operator',
                            'Agent sessions, context, tools, and the proof bundle',
                            'Understanding the change being submitted',
                        ],
                        [
                            'Reviewer',
                            'The merge decision for the risk involved',
                            'Putting their name on what ships',
                        ],
                    ],
                },
                {
                    type: 'text',
                    text: 'One person can hold the first two. On anything that can lose data, move money, or weaken security, keep the reviewer a different person from the operator.',
                },
            ],
        },
        {
            id: 'loop',
            title: 'The loop',
            blocks: [
                {
                    type: 'list',
                    ordered: true,
                    items: [
                        'Frame: write the outcome, the constraints, and the check that would prove it. If you cannot write the check, the work is still discovery.',
                        'Slice: cut until one reviewer can understand the diff in one sitting. Prefer vertical slices that run end to end over layers that only matter together.',
                        'Build: let an agent explore and plan before it edits. Correct the plan, which is cheap, instead of the diff, which is not.',
                        'Prove: the agent runs the checks and collects evidence: test output, screenshots, a recording, or before-and-after numbers.',
                        'Review: a fresh AI reviewer goes first, then a person decides. The person reviews intent, risk, and evidence, not formatting.',
                        'Learn: every miss becomes a test, a lint rule, a hook, a skill, or a line of repository guidance.',
                    ],
                },
            ],
        },
        {
            id: 'ready-done',
            title: 'Ready and done',
            blocks: [
                {
                    type: 'text',
                    text: 'The ticket is now the prompt. A work item an agent can finish unattended usually needs no more than this:',
                },
                {
                    type: 'code',
                    language: 'markdown',
                    file: 'work item',
                    code: `## Outcome
A contractor can export a load calculation as a PDF from the results page.

## Constraints
- Use the existing report layout. No new dependencies.
- Out of scope: emailing the PDF.

## Proof required
- Unit test for totals matching the on-screen result
- Desktop and mobile screenshots of the export button
- The generated PDF attached to the pull request

## Risk
Medium: customer-facing numbers. Human review required.`,
                },
                {
                    type: 'table',
                    head: ['Ready to start', 'Done'],
                    rows: [
                        [
                            'Outcome and out-of-scope are written',
                            'Deterministic gates pass in CI',
                        ],
                        [
                            'The proof required is named',
                            'The proof bundle is attached to the pull request',
                        ],
                        [
                            'Risk tier is assigned',
                            'Review findings are fixed or answered',
                        ],
                        [
                            'The agent can run the app and its checks',
                            'A named person accepted the merge and can roll it back',
                        ],
                    ],
                },
            ],
        },
        {
            id: 'flow',
            title: 'Plan around review capacity',
            blocks: [
                {
                    type: 'list',
                    items: [
                        'Limit work in progress by what reviewers can absorb, not by how many agents you can launch. When the review queue is full, operators review or improve checks instead of starting more.',
                        'Replace story points with two questions: how risky is this, and how long will it take to verify? A one-line permissions change can cost more review than a new settings page.',
                        'Run independent work in separate Git worktrees (`claude --worktree <name>`) so parallel sessions cannot edit each other’s files. Do not parallelize changes that touch the same contract.',
                        'Replace the status round with a short queue check: what is waiting on a person, what is blocked on a decision, what failed its gate twice.',
                    ],
                },
            ],
        },
        {
            id: 'retro',
            title: 'Retro the harness',
            blocks: [
                {
                    type: 'text',
                    text: 'A normal retrospective asks the team to remember to do better. An agentic one can change what the next session is able to do. Once a week, take the rework, the reverted changes, and the surprising review comments, then fix each at the strongest level that fits:',
                },
                {
                    type: 'table',
                    head: ['What happened', 'Fix'],
                    rows: [
                        [
                            'A forbidden action was attempted',
                            'Hook or permission deny rule',
                        ],
                        ['A bug got through', 'Regression test or lint rule'],
                        ['A procedure was done wrong or skipped', 'Skill'],
                        [
                            'The agent lacked a fact it could not find',
                            'A line in `CLAUDE.md` or `AGENTS.md`',
                        ],
                        [
                            'The agent guessed at a live system',
                            'Read-only MCP server or CLI access',
                        ],
                    ],
                },
                {
                    type: 'text',
                    text: 'Delete rules too. Guidance that no longer changes behaviour is context every future session pays for.',
                },
            ],
        },
        {
            id: 'measure',
            title: 'Measure delivery, not generation',
            blocks: [
                {
                    type: 'text',
                    text: 'Lines of code and prompts per day reward the wrong thing. Track a few numbers together so one cannot be gamed alone:',
                },
                {
                    type: 'list',
                    items: [
                        'Lead time from ready to merged',
                        'Time a finished change waits for review',
                        'Share of changes that needed rework after review',
                        'Escaped defects and rollbacks',
                        'Model spend per merged change',
                    ],
                },
                {
                    type: 'text',
                    text: 'To adopt this, take one team and two weeks: require a written proof line on every ticket, cap open pull requests, and hold one harness retro. Keep what reduced waiting or rework.',
                },
            ],
        },
    ],
    sources: [
        {
            label: 'AI-assisted development at Kopperfield',
            href: '/blog/ai-assisted-development-at-kopperfield',
        },
        {
            label: 'Claude Code best practices',
            href: 'https://code.claude.com/docs/en/best-practices',
        },
        {
            label: 'Claude Code worktrees',
            href: 'https://code.claude.com/docs/en/worktrees',
        },
    ],
};
