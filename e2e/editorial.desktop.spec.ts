import { test, expect } from '@playwright/test';
import { tryProductPreviews } from './product-preview-journey';

test('visitors can try all three product previews with the keyboard', async ({
    page,
}) => {
    await tryProductPreviews(page);
});

test('primary navigation and work anchors lead to complete pages', async ({
    page,
}) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Selected work' }).click();
    await expect(page).toHaveURL('/work');
    await expect(
        page.getByText(
            "Shipped, shipping, and a few things I'm still arguing with."
        )
    ).toBeVisible();
    for (const id of [
        'kopperfield',
        'perspective-labs',
        'open-source',
        'earlier-work',
    ]) {
        await expect(page.locator(`#${id}`)).toBeAttached();
    }
    for (const name of ['Tenurel', 'Parallax Studio', 'Earbud']) {
        await expect(
            page.getByRole('heading', { name, exact: true })
        ).toBeVisible();
    }
    await page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'About' })
        .click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'Mostly true facts.'
    );
    await expect(
        page.getByText(
            "I like software that works and doesn't make a speech about it.",
            {
                exact: false,
            }
        )
    ).toBeVisible();
    await page.getByRole('link', { name: 'View résumé' }).click();
    await expect(page).toHaveURL('/resume');
    await expect(
        page.getByRole('button', { name: 'Print résumé' })
    ).toBeVisible();
    await expect(page.getByText('July 2025 - Present')).toBeVisible();
});

test('the homepage opens with a role, concrete product notes, and a code link', async ({
    page,
}) => {
    await page.goto('/');
    const intro = page.locator('header').filter({
        has: page.getByRole('heading', { level: 1 }),
    });
    await expect(intro).toContainText(
        "Software engineer in Vancouver. I'm the entire engineering department at Kopperfield, building the web and mobile software electrical contractors run their day on."
    );
    await expect(intro).not.toContainText('p75 response time by 88%');
    await expect(intro).toContainText('Vancouver, BC · 49.28° N');
    await expect(
        intro.getByRole('link', { name: 'Code on GitHub' })
    ).toHaveAttribute('href', 'https://github.com/ACHultman');
    await expect(
        page.getByText('A C++/JUCE audio plugin with A-weighted metering', {
            exact: false,
        })
    ).toBeVisible();
});

test('the work page lists public repositories with links to their source', async ({
    page,
}) => {
    await page.goto('/work');
    await page
        .getByRole('navigation', { name: 'Work sections' })
        .getByRole('link', { name: 'Open source' })
        .click();
    await expect(page).toHaveURL('/work#open-source');
    const section = page.locator('#open-source');
    await expect(
        section.getByRole('heading', { name: 'Open source', exact: true })
    ).toBeVisible();
    const groups = {
        'Review and safety': [
            'mcp-pedant',
            'mcp-stickler',
            'careful-mcp-server',
        ],
        'Privacy and data': [
            'howunique',
            'right-of-access',
            'noise-baseline',
            'before-consent',
        ],
        'Things for Vancouver': [
            'make-the-ferry',
            'permits-nearby',
            'noise-log',
        ],
        Audio: ['too-loud', 'noise-kind', 'earbud'],
        'The rest': [
            'receipts-mcp',
            'Blame',
            'use-by',
            'wanderlust',
            'pr-qa-copilot',
            'claude-plugins',
        ],
    };
    await expect(section.getByRole('heading', { level: 3 })).toHaveText(
        Object.keys(groups)
    );
    for (const [title, names] of Object.entries(groups)) {
        const group = section.getByRole('region', { name: title });
        await expect(group.getByRole('heading', { level: 4 })).toHaveText(
            names
        );
        for (const name of names)
            await expect(
                group.getByRole('link', { name, exact: true })
            ).toHaveAttribute('href', `https://github.com/ACHultman/${name}`);
    }
    for (const [name, href] of Object.entries({
        'Try howunique in your browser':
            'https://achultman.github.io/howunique/',
        'Try right-of-access in your browser':
            'https://achultman.github.io/right-of-access/',
        'Open the noise-baseline explorer':
            'https://achultman.github.io/noise-baseline/',
        'See a before-consent report':
            'https://achultman.github.io/before-consent/',
        'Try make-the-ferry in your browser':
            'https://achultman.github.io/make-the-ferry/',
        'Try permits-nearby in your browser':
            'https://achultman.github.io/permits-nearby/',
        'Try noise-log in your browser':
            'https://achultman.github.io/noise-log/',
        'Try too-loud in your browser': 'https://achultman.github.io/too-loud/',
        'Try noise-kind in your browser':
            'https://achultman.github.io/noise-kind/',
        'Try Blame in your browser': 'https://achultman.github.io/Blame/',
        'Open wanderlust.hultman.dev': 'https://wanderlust.hultman.dev',
        'Visit pr-qa-copilot.vercel.app': 'https://pr-qa-copilot.vercel.app',
    }))
        await expect(
            section.getByRole('link', { name, exact: true })
        ).toHaveAttribute('href', href);
    await expect(
        section.getByRole('link', { name: 'See it set up on this site' })
    ).toHaveAttribute(
        'href',
        'https://github.com/ACHultman/achultman-web/pull/131'
    );
    await expect(
        section.getByRole('link', {
            name: 'Try it in your browser',
            exact: true,
        })
    ).toHaveAttribute('href', 'https://achultman.github.io/mcp-pedant/');
    await expect(section.locator('li')).toHaveCount(19);
    // The MCP tooling leads the list.
    await expect(section.locator('li h4').first()).toHaveText('mcp-pedant');
});

test('appearance choice persists across navigation and reload', async ({
    page,
}) => {
    await page.goto('/');
    await page
        .getByRole('button', { name: 'Switch to dark appearance' })
        .click();
    await expect(page.locator('body')).toHaveClass(/chakra-ui-dark/);
    await page.getByRole('link', { name: 'Selected work' }).click();
    await page.reload();
    await expect(page.locator('body')).toHaveClass(/chakra-ui-dark/);
});

test('core routes have no horizontal overflow at narrow widths or enlarged text', async ({
    page,
}) => {
    test.setTimeout(60000);
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const path of [
            '/',
            '/work',
            '/work/property-intelligence',
            '/work/parallax-studio',
            '/work/earbud',
            '/about',
            '/blog',
            '/contact',
            '/resume',
            '/privacy',
        ]) {
            await page.goto(path);
            expect(
                await page.evaluate(
                    () =>
                        document.documentElement.scrollWidth <=
                        window.innerWidth
                )
            ).toBe(true);
        }
    }
    await page.setViewportSize({ width: 640, height: 450 });
    await page.goto('/');
    await page.addStyleTag({ content: 'html { font-size: 200%; }' });
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth
        )
    ).toBe(true);
});

test('featured projects lead to complete case studies and back to selected work', async ({
    page,
}) => {
    for (const [name, slug] of [
        ['Tenurel', 'property-intelligence'],
        ['Parallax Studio', 'parallax-studio'],
        ['Earbud', 'earbud'],
    ] as const) {
        await page.goto('/');
        await page
            .getByRole('link', { name: `Explore ${name}`, exact: true })
            .click();
        await expect(page).toHaveURL(`/work/${slug}`);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
        await expect(
            page.getByRole('heading', { name: 'Where I am with it' })
        ).toBeVisible();
        await page.getByRole('link', { name: 'All independent work' }).click();
        await expect(page).toHaveURL('/work#perspective-labs');
    }
    const missing = await page.goto('/work/unknown-project');
    expect(missing?.status()).toBe(404);
});

test('reduced motion keeps the introduction immediately readable', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const duration = await page
        .getByRole('link', { name: 'Selected work' })
        .evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(
        duration.split(',').every((value) => parseFloat(value) <= 0.001)
    ).toBe(true);
});

test('article code copies exactly and gives feedback', async ({
    page,
    context,
}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/blog/ai-assisted-development-at-kopperfield');
    const block = page.locator('.code-block').first();
    const code = await block.locator('code').textContent();
    await block.getByRole('button', { name: 'Copy code' }).click();
    await expect(
        block.getByRole('button', { name: 'Copy code' })
    ).toContainText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        code
    );
});

test('printing a dark-mode resume uses legible paper colors', async ({
    page,
}) => {
    await page.goto('/resume');
    await page
        .getByRole('button', { name: 'Switch to dark appearance' })
        .click();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.prose h2').first()).toHaveCSS(
        'color',
        'rgb(17, 17, 17)'
    );
    await expect(page.locator('.resume-bullets').first()).toHaveCSS(
        'color',
        'rgb(17, 17, 17)'
    );
    await expect(page.locator('.resume-meta').first()).toHaveCSS(
        'color',
        'rgb(17, 17, 17)'
    );
    await expect(page.locator('body')).toHaveCSS(
        'background-color',
        'rgb(255, 255, 255)'
    );
    await expect(page.locator('.resume-toolbar')).toBeHidden();
    await expect(page.locator('.horizon-motif')).toBeHidden();
});

test('inner masthead artwork stays clear of the copy as it reflows', async ({
    page,
}) => {
    await page.addInitScript(() =>
        localStorage.setItem('chakra-ui-color-mode', 'light')
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/work');

    const masthead = page.locator('.editorial-masthead');
    const title = masthead.getByRole('heading', { level: 1 });
    const art = masthead.locator('.horizon-motif');
    const copy = masthead.locator('.masthead-copy');
    await expect(title).toHaveText('Selected work.');
    await expect(title).toHaveCSS('font-family', /Source[ _]Serif[ _]4/);
    await expect(art).toHaveAttribute('aria-hidden', 'true');
    await expect(art.locator('circle')).toHaveCSS('fill', 'rgb(193, 73, 46)');

    for (const [width, fontSize] of [
        [1280, '100%'],
        [640, '200%'],
        [390, '100%'],
    ] as const) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate((size) => {
            document.documentElement.style.fontSize = size;
        }, fontSize);
        const artwork = (await art.boundingBox())!;
        const text = (await copy.boundingBox())!;
        if (width === 1280) {
            expect(artwork.x).toBeGreaterThanOrEqual(text.x + text.width);
        } else {
            expect(artwork.y).toBeGreaterThanOrEqual(text.y + text.height);
        }
    }
});

test('the missing-page fallback uses the dark masthead palette', async ({
    page,
}) => {
    await page.addInitScript(() =>
        localStorage.setItem('chakra-ui-color-mode', 'dark')
    );
    const response = await page.goto('/editorial-test-missing-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'This page isn’t here.'
    );
    await expect(page.locator('.horizon-motif circle')).toHaveCSS(
        'fill',
        'rgb(224, 112, 84)'
    );
    await expect(page.getByRole('link', { name: 'Back home' })).toHaveAttribute(
        'href',
        '/'
    );
});

test('the complete home engraving is present without JavaScript', async ({
    browser,
}, testInfo) => {
    const context = await browser.newContext({
        ...testInfo.project.use,
        javaScriptEnabled: false,
    });
    try {
        const page = await context.newPage();
        for (const viewport of [
            { width: 1440, height: 900 },
            { width: 390, height: 844 },
        ]) {
            await page.setViewportSize(viewport);
            await page.goto('/', { waitUntil: 'domcontentloaded' });
            const engraving = page.locator('main svg').filter({
                has: page.locator('use[href^="#landscape-ridge-"]'),
            });
            await expect(engraving).toBeVisible();
            await expect(engraving.locator('use')).toHaveCount(180);
            await page.emulateMedia({ media: 'print' });
            await expect(engraving).toBeHidden();
            await page.emulateMedia({ media: 'screen' });
        }
    } finally {
        await context.close();
    }
});

test('the home painting is decorative, still for reduced motion, and follows appearance', async ({
    page,
}) => {
    const policyViolations: string[] = [];
    page.on('console', (message) => {
        if (
            message.type() === 'error' &&
            message.text().includes('Content Security Policy')
        ) {
            policyViolations.push(message.text());
        }
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const response = await page.goto('/');
    expect(response?.headers()['content-security-policy']).toContain(
        "frame-src 'none'"
    );
    const canvas = page.locator('main canvas');
    await expect(page.locator('.horizon-motif')).toHaveCount(0);
    await expect(canvas).toHaveAttribute('aria-hidden', 'true');
    const paint = () =>
        canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
    const blank = await canvas.evaluate((element: HTMLCanvasElement) => {
        const empty = document.createElement('canvas');
        empty.width = element.width;
        empty.height = element.height;
        return empty.toDataURL();
    });
    await expect.poll(paint).not.toBe(blank);
    const light = await paint();
    await page.waitForTimeout(300);
    expect(await paint()).toBe(light);
    await page
        .getByRole('button', { name: 'Switch to dark appearance' })
        .click();
    await expect.poll(paint).not.toBe(light);
    await page.emulateMedia({ media: 'print' });
    await expect(canvas).toBeHidden();
    expect(policyViolations).toEqual([]);
});

test('the dark-mode moon never sits behind the home introduction', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() =>
        localStorage.setItem('chakra-ui-color-mode', 'dark')
    );
    const moonPixelsBehindWords = () =>
        page.locator('main canvas').evaluate((canvas: HTMLCanvasElement) => {
            const origin = canvas.getBoundingClientRect();
            const scale = canvas.width / origin.width;
            const context = canvas.getContext('2d')!;
            let count = 0;
            for (const element of document.querySelectorAll(
                'main header :is(h1, p, a)'
            )) {
                const box = element.getBoundingClientRect();
                const { data } = context.getImageData(
                    (box.left - origin.left) * scale,
                    (box.top - origin.top) * scale,
                    box.width * scale,
                    box.height * scale
                );
                for (let i = 0; i < data.length; i += 4) {
                    if (data.slice(i, i + 3).join() === '233,220,180') count++;
                }
            }
            return count;
        });
    for (const [width, height] of [
        [1440, 900],
        [1440, 500],
        [390, 600],
        [320, 568],
    ] as const) {
        for (const fontSize of ['100%', '200%']) {
            await page.setViewportSize({ width, height });
            await page.goto('/');
            await page.evaluate((size) => {
                document.documentElement.style.fontSize = size;
            }, fontSize);
            await expect
                .poll(moonPixelsBehindWords, `${width}x${height} ${fontSize}`)
                .toBe(0);
        }
    }
});

test('guide pages share the editorial masthead and serif headings', async ({
    page,
}) => {
    for (const path of ['/guides', '/guides/quality-gates']) {
        await page.goto(path);
        const masthead = page.locator('.editorial-masthead');
        await expect(masthead.locator('.horizon-motif')).toHaveAttribute(
            'aria-hidden',
            'true'
        );
        for (const heading of [
            masthead.getByRole('heading', { level: 1 }),
            page.getByRole('heading', { level: 2 }).first(),
        ]) {
            await expect(heading).toHaveCSS(
                'font-family',
                /Source[ _]Serif[ _]4/
            );
            await expect(heading).toHaveCSS('font-weight', '400');
        }
    }
});
