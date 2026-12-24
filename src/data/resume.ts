import { TIMELINE } from '../constants/timeline';
import { kopperfieldResumeHighlights } from './work';

// The résumé's facts live here so the page and the MCP endpoint (/api/mcp)
// read one copy. Presentation stays in src/pages/resume.tsx.
const roles = Object.entries(TIMELINE)
    .sort(([a], [b]) => Number(b) - Number(a))
    .flatMap(([, entries]) => entries)
    .filter((entry) => !entry.subtitle.includes('degree'));
const currentRole = roles.find((role) => role.org.title === 'Kopperfield')!;
const assemblyRole = roles.find(
    (role) => role.org.title === 'Assembly Digital Media'
)!;

export interface ResumeRole {
    organization: string;
    title: string;
    dateRange: string;
    context?: string;
    highlights: string[];
}

export const resume = {
    name: 'Adam Hultman',
    headline: 'Full-stack software engineer · Vancouver, BC',
    pdfPath: '/adam-hultman-resume.pdf',
    links: [
        { label: 'hultman.dev/contact', href: 'https://hultman.dev/contact' },
        { label: 'github.com/ACHultman', href: 'https://github.com/ACHultman' },
        {
            label: 'linkedin.com/in/adam-hultman',
            href: 'https://www.linkedin.com/in/adam-hultman/',
        },
    ],
    experience: [
        {
            organization: currentRole.org.title,
            title: currentRole.subtitle,
            dateRange: currentRole.dateRange,
            context:
                'Sole full-time engineer, owning engineering operations, infrastructure, reliability, and performance. Report engineering progress and priorities in company meetings.',
            highlights: kopperfieldResumeHighlights,
        },
        {
            organization: assemblyRole.org.title,
            title: assemblyRole.subtitle,
            dateRange: assemblyRole.dateRange,
            highlights: [
                'Built a distributed link validation and repair system on AWS Lambda, SQS, and DynamoDB that processed 50K+ links.',
                'Led development of an LLM-powered WordPress editorial system used by Canadian media teams; mentored co-op developers in TypeScript, React, and backend design.',
                'Automated product-recall ingestion and publishing to WordPress with AWS CDK and EventBridge.',
                'Built URL redirect tools for content managers and engineers across WordPress, a Go API, and Express.',
            ],
        },
    ] satisfies ResumeRole[] as ResumeRole[],
    projectsContext:
        'Perspective Labs Inc. · Independent products in development',
    skills: [
        { label: 'Languages', items: ['TypeScript', 'Python', 'Go', 'C++'] },
        {
            label: 'Web & mobile',
            items: ['React', 'Next.js', 'Django', 'React Native'],
        },
        {
            label: 'Data & systems',
            items: [
                'PostgreSQL',
                'AWS',
                'OpenAI API',
                'asynchronous jobs',
                'automated testing',
                'JUCE',
            ],
        },
    ],
    education: {
        school: 'University of Victoria',
        degree: 'Bachelor of Software Engineering',
        year: 2022,
        note: 'Specialization in cybersecurity and privacy.',
    },
};
