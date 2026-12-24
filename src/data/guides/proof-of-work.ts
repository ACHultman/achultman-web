import type { Guide } from './types';

export const proofOfWork: Guide = {
    slug: 'proof-of-work',
    title: 'Proof of work for AI-written code',
    description:
        'What an AI agent should show before you believe a change works: test output, screenshots, recordings, traces, and before-and-after measurements.',
    takeaway:
        '“Done” is a claim. Ask for the thing that would look different if the change were broken.',
    updated: '2026-12-24',
    sections: [
        {
            id: 'standard',
            title: 'What counts as proof',
            blocks: [
                {
                    type: 'table',
                    head: ['Change', 'Show'],
                    rows: [
                        [
                            'Bug fix',
                            'The test failing without the fix, then passing with it',
                        ],
                        [
                            'Visual change',
                            'Desktop and mobile screenshots of the changed state',
                        ],
                        [
                            'User flow',
                            'A short recording, including the failure path',
                        ],
                        [
                            'API',
                            'Real requests and responses, including a rejected one',
                        ],
                        [
                            'Migration',
                            'A rehearsal on realistic data and the rollback steps',
                        ],
                        [
                            'Performance',
                            'Before and after numbers, same machine and method',
                        ],
                    ],
                },
                {
                    type: 'text',
                    text: 'A successful build or a page that merely loads proves very little. Neither would change if the feature did nothing.',
                },
            ],
        },
        {
            id: 'capture',
            title: 'Make evidence cheap to capture',
            blocks: [
                {
                    type: 'text',
                    text: 'If the agent can drive the app, it can collect its own proof. Playwright is one way:',
                },
                {
                    type: 'code',
                    language: 'bash',
                    code: `npx playwright screenshot --full-page http://localhost:3000 proof/desktop.png
npx playwright screenshot --full-page --device="iPhone 13" http://localhost:3000 proof/mobile.png

# Keep a trace (DOM, network, console, screenshots) for each test
npx playwright test --trace on`,
                },
                {
                    type: 'text',
                    text: 'For flows, turn on video in the test that exercises them:',
                },
                {
                    type: 'code',
                    language: 'typescript',
                    file: 'e2e/export.spec.ts',
                    code: `import { test, expect } from '@playwright/test';

test.use({ video: 'on' });

test('exports the calculation shown on screen', async ({ page }) => {
  await page.goto('/results');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PDF' }).click();
  expect((await download).suggestedFilename()).toBe('load-calculation.pdf');
});`,
                },
            ],
        },
        {
            id: 'report',
            title: 'Hand over a report, not a transcript',
            blocks: [
                {
                    type: 'code',
                    language: 'markdown',
                    file: 'pull request description',
                    code: `## What changed
Contractors can export a calculation as a PDF.

## Proof (commit 1a2b3c4)
- npm run check: passed
- e2e/export.spec.ts: passed, recording attached
- Screenshots: desktop and mobile

## Not verified
- Printing from iOS Safari

## Risk and rollback
Medium. Revert this commit; no data changes.`,
                },
                {
                    type: 'text',
                    text: 'The “Not verified” line matters as much as the passes. It tells the reviewer where to look and makes an honest gap cheaper than a confident guess.',
                },
            ],
        },
        {
            id: 'trust',
            title: 'Keep the evidence honest',
            blocks: [
                {
                    type: 'list',
                    items: [
                        'Tie evidence to a commit. After a fix, rerun what the fix could affect.',
                        'Open the screenshots and watch the recording. An attachment nobody looks at is decoration.',
                        'Read new tests for what they assert. A test that mocks the behaviour under test proves nothing about it.',
                        'Prefer checks the author cannot edit for high-risk paths, such as CI on a clean machine.',
                        'Scrub tokens, cookies, and customer data from logs, traces, and images before attaching them.',
                    ],
                },
            ],
        },
    ],
    sources: [
        {
            label: 'Claude Code best practices: give Claude a check to run',
            href: 'https://code.claude.com/docs/en/best-practices',
        },
        {
            label: 'Playwright screenshots',
            href: 'https://playwright.dev/docs/screenshots',
        },
        {
            label: 'Playwright trace viewer',
            href: 'https://playwright.dev/docs/trace-viewer',
        },
        {
            label: 'Playwright videos',
            href: 'https://playwright.dev/docs/videos',
        },
    ],
};
