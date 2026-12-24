import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdirSync } from 'node:fs';

test.describe.configure({ mode: 'parallel' });

const routes = [
    '/',
    '/work',
    '/work/property-intelligence',
    '/work/parallax-studio',
    '/work/earbud',
    '/about',
    '/contact',
    '/consulting',
    '/blog',
    '/blog/ai-assisted-development-at-kopperfield',
    '/books',
    '/bookmarks',
    '/resume',
    '/privacy',
    '/mcp',
    '/workflow-automation-roi-calculator',
    '/404',
    '/guides',
    ...readdirSync('src/data/guides')
        .filter((name) => name !== 'index.ts' && name !== 'types.ts')
        .map((name) => `/guides/${name.replace('.ts', '')}`),
    '/tools',
    ...readdirSync('src/pages/tools')
        .filter((name) => name !== 'index.tsx')
        .map((name) => `/tools/${name.replace('.tsx', '')}`),
];

for (const mode of ['light', 'dark']) {
    for (const route of routes) {
        test(`${mode}: ${route} meets automated WCAG 2.2 AA rules`, async ({
            page,
        }) => {
            test.setTimeout(60000);
            await page.addInitScript(
                (value) => localStorage.setItem('chakra-ui-color-mode', value),
                mode
            );
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.goto(route);
            await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
            // Allow entrance fades to finish before measuring rendered contrast.
            await page.waitForTimeout(2000);
            const results = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
                .analyze();
            expect(results.violations).toEqual([]);
        });
    }
}

test('tool controls and bookmark filters work from the keyboard', async ({
    page,
}) => {
    await page.goto('/tools/step-sequencer');
    const cell = page.getByRole('button', {
        name: 'Kick, step 1',
        exact: true,
    });
    await cell.focus();
    const pressed = await cell.getAttribute('aria-pressed');
    await page.keyboard.press('Space');
    await expect(cell).toHaveAttribute(
        'aria-pressed',
        pressed === 'true' ? 'false' : 'true'
    );
    await page.goto('/tools/regex-tester');
    await page.getByRole('button', { name: 'Test pattern' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status')).toHaveText('1 match.');
    await page.goto('/bookmarks');
    const all = page.getByRole('button', { name: 'All', exact: true });
    await all.focus();
    await page.keyboard.press('Space');
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await page.goto('/tools/neural-network');
    await page.getByRole('button', { name: 'Add class 0' }).focus();
    await page.keyboard.press('Enter');
    await expect(
        page.getByRole('status', { name: 'Custom training points' })
    ).toContainText('1 custom points');
});

test('active product previews remain accessible with reduced motion', async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const scan = async () => {
        const results = await new AxeBuilder({ page })
            .include('.project-demo')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
        expect(results.violations).toEqual([]);
    };
    await page.goto('/work/property-intelligence');
    const tenurel = page.getByRole('group', { name: 'Tenurel preview' });
    await tenurel
        .getByText('Read source evidence', { exact: true })
        .press('Enter');
    await expect(
        tenurel.getByText('Strata council minutes, item 4')
    ).toBeVisible();
    await scan();
    await page.goto('/work/parallax-studio');
    const parallax = page.getByRole('group', {
        name: 'Parallax Studio preview',
    });
    await parallax
        .getByRole('button', { name: 'Render sample' })
        .press('Space');
    const clip = parallax.getByRole('img', {
        name: 'Illustrated coast at dusk',
    });
    await expect(clip).toBeVisible();
    await expect(clip.locator('g')).toHaveCSS('animation-name', 'none');
    await expect(
        parallax.getByRole('button', { name: 'Play motion' })
    ).toBeHidden();
    await scan();
    await page.goto('/work/earbud');
    const slider = page.getByRole('slider', { name: 'Sample gain' });
    await slider.press('ArrowRight');
    await expect(slider).toHaveAttribute('aria-valuetext', '-9 dB');
    await scan();
});

for (const mode of ['light', 'dark']) {
    for (const route of ['books', 'bookmarks']) {
        test(`${mode}: ${route} search and reset remain accessible`, async ({
            page,
        }) => {
            await page.addInitScript(
                (value) => localStorage.setItem('chakra-ui-color-mode', value),
                mode
            );
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.setViewportSize({ width: 390, height: 844 });
            await page.goto(`/${route}`);
            const search = page.getByRole('searchbox', {
                name: `Search ${route}`,
            });
            await search.focus();
            await page.keyboard.type('n0-matching-shelf-title');
            await expect(page.getByRole('status')).toHaveText(
                `0 ${route} found`
            );
            const results = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
                .analyze();
            expect(results.violations).toEqual([]);
            await page
                .getByRole('button', { name: 'Clear filters' })
                .press('Enter');
            await expect(search).toHaveValue('');
        });
    }

    for (const route of ['compression', 'regex-tester', 'step-sequencer']) {
        test(`${mode}: interactive ${route} states remain accessible`, async ({
            page,
        }) => {
            test.setTimeout(120000);
            await page.addInitScript(
                (value) => localStorage.setItem('chakra-ui-color-mode', value),
                mode
            );
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.goto(`/tools/${route}`);
            const scan = async () => {
                await page.waitForTimeout(700);
                const results = await new AxeBuilder({ page })
                    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
                    .analyze();
                expect(results.violations).toEqual([]);
            };
            if (route === 'compression') {
                await page
                    .getByRole('button', {
                        name: 'Run-Length Encoding',
                        exact: true,
                    })
                    .click();
                await scan();
                await page
                    .getByRole('button', {
                        name: 'Huffman Coding',
                        exact: true,
                    })
                    .click();
                const next = page.getByRole('button', {
                    name: 'Next step',
                    exact: true,
                });
                for (let i = 0; i < 100 && (await next.isEnabled()); i++)
                    await next.click();
                await expect(next).toBeDisabled();
                await scan();
                await page.getByRole('button', { name: /^Custom/ }).click();
                await page
                    .getByLabel('Text to compress')
                    .fill('Accessible input');
            } else if (route === 'regex-tester') {
                await page
                    .getByRole('button', { name: 'Test pattern' })
                    .click();
                await expect(page.getByRole('status')).toHaveText('1 match.');
                await scan();
                await page.getByLabel('Pattern', { exact: true }).fill('[');
                await page
                    .getByRole('button', { name: 'Test pattern' })
                    .click();
                await expect(
                    page.locator('.regex-tool').getByRole('alert')
                ).toBeVisible();
            } else {
                await page
                    .getByRole('button', { name: 'Kick, step 1', exact: true })
                    .click();
            }
            await scan();
        });
    }
    for (const route of [
        '/',
        '/work',
        '/contact',
        '/blog',
        '/blog/ai-assisted-development-at-kopperfield',
        '/tools',
        '/guides',
        '/guides/skills-and-hooks',
        '/guides/quality-gates',
    ]) {
        test(`${mode}: mobile ${route} remains accessible`, async ({
            page,
        }) => {
            test.setTimeout(60000);
            await page.setViewportSize({ width: 390, height: 844 });
            await page.addInitScript(
                (value) => localStorage.setItem('chakra-ui-color-mode', value),
                mode
            );
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.goto(route);
            await page.waitForTimeout(2000);
            const results = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
                .analyze();
            expect(results.violations).toEqual([]);
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth + 1
                )
            ).toBe(true);
        });
    }
}
