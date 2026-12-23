import { test, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';
import path from 'node:path';

// Discover routes independently of the sitemap/metadata registry so a new
// tool cannot silently inherit the homepage's canonical URL again.
const toolPaths = readdirSync(path.join(process.cwd(), 'src/pages/tools'))
    .filter((file) => file.endsWith('.tsx') && file !== 'index.tsx')
    .map((file) => `/tools/${file.replace(/\.tsx$/, '')}`);

const guidePaths = readdirSync(path.join(process.cwd(), 'src/data/guides'))
    .filter((file) => file !== 'index.ts' && file !== 'types.ts')
    .map((file) => `/guides/${file.replace(/\.ts$/, '')}`);

test('projects, consulting, guides, and every tool have page-specific server HTML and correct indexing', async ({
    page,
    request,
}) => {
    test.setTimeout(120_000);
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    const titles = new Set<string>();

    for (const route of [
        '/work/property-intelligence',
        '/work/parallax-studio',
        '/work/earbud',
        '/consulting',
        '/workflow-automation-roi-calculator',
        '/guides',
        ...guidePaths,
        ...toolPaths,
    ]) {
        const response = await request.get(route);
        expect(response.status(), route).toBe(200);
        const robotsHeader = response.headers()['x-robots-tag'] || '';
        if (process.env.PLAYWRIGHT_PREVIEW === 'true') {
            expect(robotsHeader, route).toMatch(/noindex/);
        } else {
            expect(robotsHeader, route).not.toMatch(/noindex/);
        }
        const html = await response.text();
        const seo = await page.evaluate((source) => {
            const document = new DOMParser().parseFromString(
                source,
                'text/html'
            );
            return {
                title: document.title,
                canonicals: Array.from(
                    document.querySelectorAll('link[rel="canonical"]')
                ).map((link) => link.getAttribute('href')),
                og: document
                    .querySelector('meta[property="og:url"]')
                    ?.getAttribute('content'),
                description: document
                    .querySelector('meta[name="description"]')
                    ?.getAttribute('content'),
                robots: document
                    .querySelector('meta[name="robots"]')
                    ?.getAttribute('content'),
                headings: document.querySelectorAll('h1').length,
            };
        }, html);
        const canonical = `https://hultman.dev${route}`;
        expect(seo.canonicals, route).toEqual([canonical]);
        expect(seo.og, route).toBe(canonical);
        expect(seo.description?.length, route).toBeGreaterThan(40);
        expect(seo.robots, route).not.toMatch(/noindex/);
        expect(seo.headings, route).toBe(1);
        expect(titles.has(seo.title), `Duplicate title at ${route}`).toBe(
            false
        );
        titles.add(seo.title);
        expect(xml, route).toContain(`<loc>${canonical}</loc>`);
    }
});

test('consulting is reachable and leads prospective clients to contact', async ({
    page,
}) => {
    await page.goto('/');
    await page
        .locator('footer')
        .getByRole('link', { name: 'Consulting', exact: true })
        .click();
    await expect(page).toHaveURL('/consulting');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'AI and software consulting in Vancouver.'
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://hultman.dev/consulting'
    );
    const schemas = (
        await page
            .locator('script[type="application/ld+json"]')
            .allTextContents()
    ).map((value) => JSON.parse(value));
    const service = schemas.find((value) => value['@type'] === 'Service');
    expect(service.provider.name).toBe('Adam Hultman');
    expect(service.url).toBe('https://hultman.dev/consulting');
    await page.getByRole('link', { name: 'Discuss a project' }).first().click();
    await expect(page).toHaveURL('/contact');
    await expect(
        page.getByRole('button', { name: 'Send message', exact: true })
    ).toBeVisible();
});

test('consulting reflows on phones and tablets', async ({ page }) => {
    await page.goto('/consulting');
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= window.innerWidth
            ),
            `${width}px`
        ).toBe(true);
    }
});

test('consulting scope planner explains its recommendations and connects to ROI', async ({
    page,
}) => {
    await page.goto('/consulting');
    await page.getByRole('link', { name: 'Plan your scope' }).press('Enter');
    await expect(page).toHaveURL('/consulting#scope-planner');
    const planner = page.getByRole('region', {
        name: 'Find your starting point',
    });
    await expect(planner).toBeFocused();
    const result = planner.getByRole('status');
    const outcome = planner.getByRole('combobox', {
        name: 'How defined is the outcome?',
    });
    const scope = planner.getByRole('combobox', {
        name: 'What needs to change?',
    });
    const ownership = planner.getByRole('combobox', {
        name: 'What happens after the build?',
    });

    await expect(result).toContainText('Advisory');
    await expect(result).toContainText('Define a measurable outcome');

    await page.keyboard.press('Tab');
    await expect(outcome).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(result).toContainText('Build sprint');
    await expect(result).toContainText('2–6 weeks');
    await expect(result).toContainText('acceptance threshold');

    await scope.selectOption('multiple');
    await expect(result).toContainText('Advisory');
    await expect(result).toContainText('Map the integration boundaries');

    await ownership.selectOption('rollout');
    await expect(result).toContainText('Embedded engineering');
    await expect(result).toContainText('6–12+ weeks');
    await expect(result).toContainText('quality, latency, and cost limits');
    await expect(
        planner.getByRole('link', { name: 'Discuss this scope' })
    ).toHaveAttribute('href', '/contact');

    await planner
        .getByRole('link', { name: 'Estimate workflow automation ROI' })
        .click();
    await expect(page).toHaveURL('/workflow-automation-roi-calculator');
});
