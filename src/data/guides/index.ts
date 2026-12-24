import { agenticAgile } from './agentic-agile';
import { mcpServers } from './mcp-servers';
import { modelSelection } from './model-selection';
import { proofOfWork } from './proof-of-work';
import { qualityGates } from './quality-gates';
import { skillsAndHooks } from './skills-and-hooks';
import type { Guide } from './types';

// Reading order: the method first, then the tools that make it work.
export const guides: Guide[] = [
    agenticAgile,
    modelSelection,
    skillsAndHooks,
    mcpServers,
    qualityGates,
    proofOfWork,
];

export type { Guide, GuideBlock } from './types';
