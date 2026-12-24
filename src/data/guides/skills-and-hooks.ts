import type { Guide } from './types';

export const skillsAndHooks: Guide = {
    slug: 'skills-and-hooks',
    title: 'Claude Code skills and hooks',
    description:
        'Where repository knowledge belongs in Claude Code: CLAUDE.md for facts, skills for procedures, and hooks for rules that must run, with working examples.',
    takeaway:
        'A skill teaches the agent how you do something. A hook runs whether or not the agent remembers.',
    updated: '2026-12-24',
    sections: [
        {
            id: 'where',
            title: 'Put each instruction in the right place',
            blocks: [
                {
                    type: 'table',
                    head: ['Use', 'For', 'Loaded or run'],
                    rows: [
                        [
                            '`CLAUDE.md` / `AGENTS.md`',
                            'Commands, conventions, and traps the code does not reveal',
                            'In every session',
                        ],
                        [
                            'Skill',
                            'A repeatable procedure: release, triage, proof collection',
                            'When relevant, or with `/name`',
                        ],
                        [
                            'Hook',
                            'A rule or automation that must not depend on memory',
                            'By the harness, on an event',
                        ],
                        [
                            'Subagent',
                            'A bounded role with its own context and tools',
                            'When delegated',
                        ],
                    ],
                },
                {
                    type: 'text',
                    text: 'Keep the always-loaded file short. Before adding a line, ask whether the agent could find it by reading the code, and whether it would actually look.',
                },
            ],
        },
        {
            id: 'skills',
            title: 'Write a skill',
            blocks: [
                {
                    type: 'text',
                    text: 'A skill is a folder with a `SKILL.md`. The description decides when it is picked up, so say what it does and when to use it. Commit it and the whole team gets the same procedure.',
                },
                {
                    type: 'code',
                    language: 'markdown',
                    file: '.claude/skills/prove-it/SKILL.md',
                    code: `---
name: prove-it
description: Collects proof that a change works. Use after implementing a change and before opening or updating a pull request.
---
1. Run \`npm run check\`. Stop and fix any failure.
2. Start the app and exercise the changed behaviour, not just the home page.
3. For UI changes, save desktop and mobile screenshots to proof/.
4. For bug fixes, show the test failing without the fix and passing with it.
5. Report the commit SHA, commands, results, and anything not verified.
Never include secrets or customer data in evidence.`,
                },
                {
                    type: 'list',
                    items: [
                        'Write what is specific to your team. The model already knows how to write a test.',
                        'Add `disable-model-invocation: true` to anything with side effects, such as a release, so only a person can start it.',
                        'Put deterministic steps in a script inside the skill folder and have the skill run it.',
                        'Try the skill in a fresh session. If it does not trigger, fix the description.',
                    ],
                },
            ],
        },
        {
            id: 'hooks',
            title: 'Enforce with hooks',
            blocks: [
                {
                    type: 'text',
                    text: 'Hooks are commands Claude Code runs at lifecycle events. `PreToolUse` can block a call, `PostToolUse` can react to one, and `Stop` can send the agent back to work. For command hooks, exit code `2` blocks and returns stderr to the model.',
                },
                {
                    type: 'code',
                    language: 'json',
                    file: '.claude/settings.json',
                    code: `{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "\\"$CLAUDE_PROJECT_DIR\\"/.claude/hooks/protect.sh" }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \\"$f\\"" }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "\\"$CLAUDE_PROJECT_DIR\\"/.claude/hooks/check.sh" }
        ]
      }
    ]
  }
}`,
                },
                {
                    type: 'code',
                    language: 'bash',
                    file: '.claude/hooks/protect.sh',
                    code: `#!/bin/bash
# Block edits to env files and to migrations that already exist on main.
path=$(jq -er '.tool_input.file_path') || { echo "Blocked: unreadable hook input" >&2; exit 2; }
relative=\${path#"$CLAUDE_PROJECT_DIR"/}

case "$relative" in
  *.env.example) exit 0 ;;
  .env|.env.*|*/.env|*/.env.*)
    echo "Blocked: ask a person to change $relative." >&2
    exit 2 ;;
  *migrations/*)
    if git -C "$CLAUDE_PROJECT_DIR" cat-file -e "origin/main:$relative" 2>/dev/null; then
      echo "Blocked: $relative has shipped. Write a new migration." >&2
      exit 2
    fi ;;
esac`,
                },
                {
                    type: 'code',
                    language: 'bash',
                    file: '.claude/hooks/check.sh',
                    code: `#!/bin/bash
# Do not finish with failing checks. Retries once, so it cannot loop.
[ "$(jq -r '.stop_hook_active')" = "true" ] && exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2
[ -z "$(git status --porcelain)" ] && exit 0
npm run check 1>&2 || exit 2`,
                },
                {
                    type: 'text',
                    text: 'Make both scripts executable with `chmod +x`, then confirm they are registered with `/hooks`. Test each by triggering the thing it should stop.',
                },
            ],
        },
        {
            id: 'limits',
            title: 'Know what a hook does not cover',
            blocks: [
                {
                    type: 'list',
                    items: [
                        'The protect script matches file-edit tools only. A shell command can still write the same file, so add permission rules or a sandbox where that matters.',
                        'The Stop script lets the agent finish after one retry. CI and branch protection remain the gate that cannot be talked past.',
                        'Hooks run real commands with your permissions. Review hook changes like any other executable code.',
                        'Keep them fast. A slow check on every edit teaches people to turn it off.',
                    ],
                },
            ],
        },
    ],
    sources: [
        {
            label: 'Claude Code skills',
            href: 'https://code.claude.com/docs/en/skills',
        },
        {
            label: 'Claude Code hooks guide',
            href: 'https://code.claude.com/docs/en/hooks-guide',
        },
        {
            label: 'Claude Code memory and AGENTS.md',
            href: 'https://code.claude.com/docs/en/memory',
        },
    ],
};
