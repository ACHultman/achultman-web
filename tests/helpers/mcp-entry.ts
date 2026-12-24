// One import graph for tests/mcp.test.cjs, so the handler, the Notion service,
// and the data modules it compares against share module instances.
export { createSiteMcpHandler, serveMcp } from '../../src/lib/mcp/http';
export { createWriting } from '../../src/lib/mcp/writing';
export {
    MCP_INSTRUCTIONS,
    MCP_PROMPTS,
    MCP_RESOURCES,
    MCP_TOOLS,
} from '../../src/lib/mcp/catalog';
export {
    groupedOpenSourceProjects,
    openSourceGroups,
    visibleOpenSourceProjects,
} from '../../src/data/openSource';
export { fetchNotion, fetchNotions } from '../../src/services/notion';
export { projects } from '../../src/data/projects';
export { guides } from '../../src/data/guides';
export { kopperfieldResumeHighlights } from '../../src/data/work';
export { MCP_CORS_HEADERS } from '../../src/lib/mcp/cors';
