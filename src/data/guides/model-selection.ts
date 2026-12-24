import type { Guide } from './types';

export const modelSelection: Guide = {
    slug: 'model-selection',
    title: 'Use the right model for the job',
    description:
        'How to choose Claude models and effort levels in Claude Code for planning, implementation, search, and review, and when to escalate.',
    takeaway:
        'Spend capability where a mistake is expensive or hard to spot. Spend less where a test will catch it immediately.',
    updated: '2026-12-24',
    sections: [
        {
            id: 'match',
            title: 'Match the model to the cost of being wrong',
            blocks: [
                {
                    type: 'table',
                    head: ['Job', 'Start with', 'Why'],
                    rows: [
                        [
                            'Collecting files, summarizing logs, checking links',
                            '`haiku`, in a subagent',
                            'Narrow, easy to verify, often repeated',
                        ],
                        [
                            'Well-scoped changes with good tests',
                            '`sonnet`',
                            'The checks carry the risk',
                        ],
                        [
                            'Multi-file features, debugging, design decisions',
                            '`opus`',
                            'Judgment matters and errors are subtle',
                        ],
                        [
                            'The hardest, longest-running problems',
                            '`fable`, where your account has it',
                            'Worth it when smaller models keep missing',
                        ],
                    ],
                },
                {
                    type: 'text',
                    text: 'These are aliases, so the model behind each one changes over time and can differ by provider. Run `/status` to see what you are actually on. Pin a full model name in automation that must not shift underneath you.',
                },
            ],
        },
        {
            id: 'effort',
            title: 'Effort is a second control',
            blocks: [
                {
                    type: 'text',
                    text: 'Change how long the model deliberates with `/effort` before reaching for a bigger model.',
                },
                {
                    type: 'list',
                    items: [
                        '`low`: brainstorming, a first sketch, or a rename you will read line by line anyway.',
                        '`medium`: everyday feature work with a clear scope.',
                        '`high` or `xhigh`: unfamiliar bugs, flaky tests, schema changes, anywhere a missed case is easy to overlook.',
                        '`max`: a hard problem you want worked through unattended. On routine tasks it mostly adds cost.',
                    ],
                },
            ],
        },
        {
            id: 'split',
            title: 'Plan with one model, build with another',
            blocks: [
                {
                    type: 'text',
                    text: 'The `opusplan` alias uses Opus in plan mode and switches to Sonnet to execute. It suits work where the decision is hard and the typing is not. Delegated roles can pin their own model, so a search helper stays cheap even when the main session is not:',
                },
                {
                    type: 'code',
                    language: 'bash',
                    code: `claude --model opusplan          # plan on Opus, execute on Sonnet
claude --model sonnet            # a routine session`,
                },
                {
                    type: 'code',
                    language: 'markdown',
                    file: '.claude/agents/scout.md',
                    code: `---
name: scout
description: Finds the files and call sites related to a change. Use before editing unfamiliar code.
tools: Read, Grep, Glob
model: haiku
---
Return file paths, symbol names, and one line on why each matters. No proposals.`,
                },
            ],
        },
        {
            id: 'escalate',
            title: 'Escalate on evidence',
            blocks: [
                {
                    type: 'list',
                    items: [
                        'Two failed corrections usually means the context is wrong. Run `/clear` and write a better brief before paying for more capability.',
                        'If the brief is good and the model still misses cases, raise effort, then the model.',
                        'Use a strong model for review even when a cheaper one wrote the change, especially for security, billing, and migrations.',
                        'On a paid Claude plan, check `/usage` before blaming the model: it attributes recent usage to skills, subagents, plugins, and MCP servers.',
                    ],
                },
            ],
        },
        {
            id: 'evaluate',
            title: 'Test the choice on your own work',
            blocks: [
                {
                    type: 'text',
                    text: 'Public benchmarks do not know your repository. Keep five or six real, finished tasks with their tests. When a model changes, replay them and compare pass rate, rework, wall-clock time, and cost. Cheap output that needs a second review is not cheap.',
                },
            ],
        },
    ],
    sources: [
        {
            label: 'Claude Code model configuration',
            href: 'https://code.claude.com/docs/en/model-config',
        },
        {
            label: 'Claude Code subagents',
            href: 'https://code.claude.com/docs/en/sub-agents',
        },
        {
            label: 'Claude Code costs',
            href: 'https://code.claude.com/docs/en/costs',
        },
    ],
};
