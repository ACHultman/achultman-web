import type { Guide } from './types';

export const mcpServers: Guide = {
    slug: 'mcp-servers',
    title: 'MCP servers: give agents context, not keys',
    description:
        'A practical guide to Model Context Protocol servers in Claude Code: when to use one, how to share it, and how to limit what an agent can read and change.',
    takeaway:
        'Connect the systems that answer questions first. Grant write access one tool at a time, for a reason you can name.',
    updated: '2026-12-24',
    sections: [
        {
            id: 'when',
            title: 'Reach for a CLI first',
            blocks: [
                {
                    type: 'text',
                    text: 'The Model Context Protocol (MCP) is a standard way to hand an agent tools from another system. If that system already has a good CLI, such as `gh`, use it: there is nothing extra to run or configure. Add an MCP server when the useful data lives behind an API the agent cannot otherwise reach, like an issue tracker, error monitoring, or internal docs.',
                },
                {
                    type: 'text',
                    text: 'A connection fixes retrieval, not judgment. An agent that can query production errors still needs a test, a gate, or a person to decide whether its fix is safe.',
                },
            ],
        },
        {
            id: 'add',
            title: 'Add and share a server',
            blocks: [
                {
                    type: 'code',
                    language: 'bash',
                    code: `# Private to you, in this project (the default "local" scope)
claude mcp add --transport http notion https://mcp.notion.com/mcp

# Shared with the team through a committed .mcp.json
claude mcp add --transport http --scope project sentry https://mcp.sentry.dev/mcp

# Check connection and sign-in status
claude mcp list`,
                },
                {
                    type: 'text',
                    text: 'Use `local` for personal or experimental servers, `project` for what the whole repository needs, and `user` for tools you want everywhere. Never commit a token. `.mcp.json` expands environment variables:',
                },
                {
                    type: 'code',
                    language: 'json',
                    file: '.mcp.json',
                    code: `{
  "mcpServers": {
    "internal-docs": {
      "type": "http",
      "url": "https://docs.example.com/mcp",
      "headers": { "Authorization": "Bearer \${DOCS_MCP_TOKEN}" }
    }
  }
}`,
                },
            ],
        },
        {
            id: 'limits',
            title: 'Limit the blast radius',
            blocks: [
                {
                    type: 'list',
                    items: [
                        'Treat everything a server returns as untrusted input. A ticket, web page, or log line can carry instructions aimed at your agent.',
                        'Give each server a credential with the narrowest scope that works. Prefer read-only database roles against a replica or staging copy.',
                        'Be careful when one session can read private data, read untrusted text, and send data out. That combination is how injection becomes exfiltration.',
                        'Enforce the limit in permissions, not in the prompt:',
                    ],
                },
                {
                    type: 'code',
                    language: 'json',
                    file: '.claude/settings.json',
                    code: `{
  "permissions": {
    "ask": ["mcp__github__create_pull_request"],
    "deny": ["mcp__github__merge_pull_request"]
  }
}`,
                },
                {
                    type: 'text',
                    text: 'Rule names follow `mcp__<server>__<tool>`. Check `/mcp` for the server and tool names in your setup.',
                },
            ],
        },
        {
            id: 'context',
            title: 'Keep the toolbox small',
            blocks: [
                {
                    type: 'text',
                    text: 'Every connected server adds something to context and another way to go wrong. Disable the ones a project does not use. When you build your own, expose a few task-shaped tools with clear descriptions and bounded results, such as `get_recent_errors(service, limit)`, rather than one tool that runs arbitrary queries.',
                },
            ],
        },
        {
            id: 'ci',
            title: 'Be explicit in CI',
            blocks: [
                {
                    type: 'text',
                    text: 'Non-interactive `claude -p` loads a repository’s hooks and `.mcp.json` servers without the interactive trust prompts. On code you do not control, such as a fork’s pull request, start with `--bare`, which skips that discovery, and pass only the tools the job needs. Keep production credentials out of the runner.',
                },
            ],
        },
    ],
    sources: [
        {
            label: 'Claude Code MCP',
            href: 'https://code.claude.com/docs/en/mcp',
        },
        {
            label: 'Claude Code permissions',
            href: 'https://code.claude.com/docs/en/permissions',
        },
        {
            label: 'Claude Code non-interactive mode',
            href: 'https://code.claude.com/docs/en/headless',
        },
        {
            label: 'Model Context Protocol',
            href: 'https://modelcontextprotocol.io',
        },
    ],
};
