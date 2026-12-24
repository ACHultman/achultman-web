import type { Guide } from './types';

export const qualityGates: Guide = {
    slug: 'quality-gates',
    title: 'Quality gates and AI code review',
    description:
        'Layered quality gates for AI-written code: fast local checks, required CI, risk tiers, AI review with a fresh context, and a human merge decision.',
    takeaway:
        'If a violation is recoverable, guidance may be enough. If it can lose data, open a hole, or move money, make it a gate.',
    updated: '2026-12-24',
    sections: [
        {
            id: 'layers',
            title: 'Stack the gates from cheap to costly',
            blocks: [
                {
                    type: 'table',
                    head: ['Layer', 'Catches', 'Blocks?'],
                    rows: [
                        [
                            'Hooks in the session',
                            'Forbidden edits, format and type errors',
                            'Yes, immediately',
                        ],
                        [
                            'Required CI',
                            'Tests, lint, types, build, dependency and code scanning',
                            'Yes, through branch protection',
                        ],
                        [
                            'AI review',
                            'Logic errors, missed cases, gaps against the spec',
                            'Advisory until it has earned trust',
                        ],
                        [
                            'Human review',
                            'Wrong problem, bad trade-off, unacceptable risk',
                            'Yes, by risk tier',
                        ],
                        [
                            'Production signals',
                            'What none of the above could see',
                            'Triggers rollback',
                        ],
                    ],
                },
                {
                    type: 'text',
                    text: 'Give the agent the same commands CI runs, ideally as one script such as `npm run check`. A gate the agent can run itself gets fixed before anyone reviews it.',
                },
            ],
        },
        {
            id: 'risk',
            title: 'Scale review to risk',
            blocks: [
                {
                    type: 'table',
                    head: ['Tier', 'Examples', 'Required'],
                    rows: [
                        [
                            'Low',
                            'Copy, styling, internal docs',
                            'CI and a screenshot where visible',
                        ],
                        [
                            'Medium',
                            'Product behaviour, APIs, dependencies',
                            'CI, proof, AI review, one person',
                        ],
                        [
                            'High',
                            'Auth, billing, migrations, data deletion',
                            'All of the above, a second person or domain owner, a rollback plan',
                        ],
                    ],
                },
                {
                    type: 'text',
                    text: 'Protect the gates themselves. A change that deletes a test, loosens a lint rule, or edits CI should be visible and reviewed as high risk. An agent asked to make checks pass may otherwise do exactly that.',
                },
            ],
        },
        {
            id: 'ai-review',
            title: 'Review with a reader who did not write it',
            blocks: [
                {
                    type: 'text',
                    text: 'The session that wrote the code shares its own assumptions. A reviewer with fresh context sees the diff the way a colleague would. In Claude Code:',
                },
                {
                    type: 'code',
                    language: 'bash',
                    code: `/code-review              # review the current diff
/code-review high 123     # a deeper pass on pull request 123
/security-review          # look for vulnerabilities on this branch`,
                },
                {
                    type: 'text',
                    text: 'Anthropic also offers a managed GitHub Code Review for Team and Enterprise plans, and other review products exist. Judge any of them on your own pull requests: how many findings were real, how many real bugs it missed, and how much noise people had to dismiss.',
                },
            ],
        },
        {
            id: 'custom',
            title: 'Give the reviewer a narrow brief',
            blocks: [
                {
                    type: 'code',
                    language: 'markdown',
                    file: '.claude/agents/reviewer.md',
                    code: `---
name: reviewer
description: Reviews a change against its spec. Use after implementing and before opening a pull request.
tools: Read, Grep, Glob
model: opus
---
You are reviewing code you did not write. Compare the changed files with the spec.
Report only problems that affect correctness, security, or data. Skip style.
For each: file and line, the input or sequence that breaks it, and how sure you are.
If you find nothing, say what you checked.`,
                },
                {
                    type: 'list',
                    items: [
                        'Ask for a failing scenario. A finding that cannot describe how to break the code is a hypothesis.',
                        'Verify findings before fixing them. A reviewer told to find problems will find something.',
                        'Fix or answer every real finding, then rerun the gates on the new commit.',
                        'AI approval is not sign-off. A named person still owns the merge.',
                    ],
                },
            ],
        },
        {
            id: 'earn',
            title: 'Let tools earn a blocking role',
            blocks: [
                {
                    type: 'text',
                    text: 'Run a new reviewer beside the existing process first. Make it required only once its signal holds up, because a gate people learn to override is worse than no gate. At Kopperfield we took that line: narrow helpers earned a place quickly, and dependable code review took longer.',
                },
            ],
        },
    ],
    sources: [
        {
            label: 'Claude Code local code review',
            href: 'https://code.claude.com/docs/en/code-review-local',
        },
        {
            label: 'Claude Code Review for GitHub',
            href: 'https://code.claude.com/docs/en/code-review',
        },
        {
            label: 'AI-assisted development at Kopperfield',
            href: '/blog/ai-assisted-development-at-kopperfield',
        },
    ],
};
