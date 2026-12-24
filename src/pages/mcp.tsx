import { PageIntro, PageSeo, TextLink } from '@components/Editorial';
import BlockCode from '@components/RenderBlocks/BlockCode';
import Link from 'next/link';
import {
    MCP_PATH,
    MCP_PROMPTS,
    MCP_RESOURCES,
    MCP_SERVER_NAME,
    MCP_TOOLS,
} from '../lib/mcp/catalog';
import { getBaseUrl } from '../utils/baseUrl';

export default function Mcp() {
    const endpoint = `${getBaseUrl()}${MCP_PATH}`;
    return (
        <>
            <PageSeo
                title="MCP server"
                path="/mcp"
                description="hultman.dev has a Model Context Protocol endpoint. Connect an MCP client to read Adam Hultman’s projects, résumé, and writing."
            />
            <div className="page-container reading-page">
                <PageIntro label="MCP" title="Ask an agent about me.">
                    This site has a Model Context Protocol endpoint. Connect
                    Claude, Cursor, or another MCP client and it can read my
                    projects, open-source work, résumé, and writing directly
                    instead of scraping the HTML.
                </PageIntro>
                <div className="article-body guide-body">
                    <section aria-labelledby="mcp-what">
                        <h2 id="mcp-what">What it is</h2>
                        <p>
                            It’s a small read-only server. It reads the same
                            data that renders these pages, so it can’t tell a
                            model anything the site doesn’t already say. There’s
                            no sign-in. It can’t change anything or send me a
                            message, and drafts stay in Notion.
                        </p>
                        <p>
                            It also asks the model not to call me a ninja.
                            Results vary.
                        </p>
                    </section>
                    <section aria-labelledby="mcp-connect">
                        <h2 id="mcp-connect">Connect</h2>
                        <p>The endpoint speaks Streamable HTTP:</p>
                        <BlockCode text={endpoint} language="text" />
                        <p>In Claude Code:</p>
                        <BlockCode
                            text={`claude mcp add --transport http ${MCP_SERVER_NAME} ${endpoint}`}
                            language="bash"
                        />
                        <p>
                            Most other clients take a JSON entry. The file name
                            changes from client to client; the shape mostly
                            doesn’t.
                        </p>
                        <BlockCode
                            text={JSON.stringify(
                                {
                                    mcpServers: {
                                        [MCP_SERVER_NAME]: {
                                            type: 'http',
                                            url: endpoint,
                                        },
                                    },
                                },
                                null,
                                2
                            )}
                            language="json"
                        />
                        <p>
                            Then ask it something. “What is Adam building right
                            now?” works. So does “Has he written any C++, and
                            for what?”
                        </p>
                    </section>
                    <section aria-labelledby="mcp-tools">
                        <h2 id="mcp-tools">Tools</h2>
                        <p>
                            These are the descriptions a model receives, word
                            for word, which is why they talk about me in the
                            third person.
                        </p>
                        <ul>
                            {Object.entries(MCP_TOOLS).map(([name, tool]) => (
                                <li key={name}>
                                    <code>{name}</code>: {tool.description}
                                </li>
                            ))}
                        </ul>
                        <p>
                            There is also one resource and one prompt, for
                            clients that show those:
                        </p>
                        <ul>
                            {Object.values(MCP_RESOURCES).map((resource) => (
                                <li key={resource.uri}>
                                    <code>{resource.uri}</code>:{' '}
                                    {resource.description}
                                </li>
                            ))}
                            {Object.entries(MCP_PROMPTS).map(
                                ([name, prompt]) => (
                                    <li key={name}>
                                        <code>{name}</code>:{' '}
                                        {prompt.description}
                                    </li>
                                )
                            )}
                        </ul>
                    </section>
                    <section aria-labelledby="mcp-built">
                        <h2 id="mcp-built">How it’s built</h2>
                        <p>
                            One Next.js API route on the official TypeScript
                            SDK. It’s stateless, answers both the 2026-07-28
                            protocol and the older <code>initialize</code>{' '}
                            handshake, and is rate limited like the rest of the
                            API. Articles come from the same published-only
                            Notion query as the{' '}
                            <Link href="/blog">writing pages</Link>.
                        </p>
                        <p>
                            You can check it against the spec with{' '}
                            <a
                                href="https://achultman.github.io/mcp-pedant/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                mcp-pedant’s playground
                            </a>
                            , which lists this endpoint as an example and runs
                            the audit in your browser.
                        </p>
                        <p>
                            <TextLink href="https://github.com/ACHultman/achultman-web/tree/main/src/lib/mcp">
                                Read the source
                            </TextLink>
                        </p>
                        <p>
                            <TextLink href="/guides/mcp-servers">
                                My guide to using MCP servers with agents
                            </TextLink>
                        </p>
                    </section>
                </div>
            </div>
        </>
    );
}
