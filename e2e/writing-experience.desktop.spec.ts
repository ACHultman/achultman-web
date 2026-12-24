import { test, expect, type Page } from '@playwright/test';

const article =
    '/blog/building-a-multi-agent-ai-team-from-solo-agent-to-coordinated-crew';

async function expectNoOverflow(page: Page) {
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            `Page width at ${width}px`
        ).toBeLessThanOrEqual(width);
    }
}

test('writing hub spotlights the newest published article and filters by title, topic and tag', async ({
    page,
}) => {
    await page.goto('/blog');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const featured = page.locator('section[aria-labelledby="featured-title"]');
    await expect(featured.getByText('Featured', { exact: true })).toBeVisible();
    const latest = await page.evaluate(() => {
        const data = document.querySelector('#__NEXT_DATA__')!.textContent!;
        return JSON.parse(data).props.pageProps.posts[0];
    });
    await expect(featured.getByRole('heading')).toHaveText(latest.title);
    await expect(
        featured.getByRole('link', { name: 'Read article' })
    ).toHaveAttribute('href', `/blog/${latest.slug}`);
    await expect(
        featured.getByText(`${latest.readingTime} min read`)
    ).toBeVisible();
    await expect(featured.locator('time')).toHaveAttribute(
        'datetime',
        latest.publishedDate
    );

    const rows = page.locator('.writing-topic .article-row');
    const total = await rows.count();
    expect(total).toBeGreaterThan(2);
    const topics = page
        .getByRole('navigation', { name: 'Writing topics' })
        .getByRole('link');
    expect(await topics.count()).toBeGreaterThan(1);
    for (const link of await topics.all()) {
        const href = await link.getAttribute('href');
        const count = await page.locator(`${href} .article-row`).count();
        await expect(link).toHaveText(new RegExp(`${count}$`));
    }

    const filter = page.getByRole('searchbox', { name: 'Filter the archive' });
    await filter.fill('multi-agent');
    await expect(rows).toHaveCount(1);
    await expect(rows.getByRole('link')).toHaveAttribute('href', article);
    await filter.fill('ai-assisted development');
    await expect(page.locator('#ai-development .article-row')).not.toHaveCount(
        0
    );
    await expect(page.locator('#react-nextjs')).toHaveCount(0);
    await filter.fill('scalable systems');
    await expect(
        page.locator('#performance-and-systems .article-row').first()
    ).toBeVisible();
    await filter.fill('no-such-article-filter');
    await expect(rows).toHaveCount(0);
    await expect(page.getByRole('status')).toContainText(
        'No articles match your filter.'
    );
    await expect(featured).toBeVisible();
    await filter.clear();
    await expect(rows).toHaveCount(total);
    await expectNoOverflow(page);
});

test('desktop article tracks the current heading and progress, with copyable code and related navigation', async ({
    page,
    context,
}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(article);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const progress = page.getByRole('progressbar', {
        name: 'Article reading progress',
    });
    await expect(progress).toHaveJSProperty('value', 0);
    const toc = page.getByRole('navigation', { name: 'On this page' });
    const links = toc.getByRole('link');
    expect(await links.count()).toBeGreaterThan(2);
    const targetLink = links.nth(1);
    const hash = (await targetLink.getAttribute('href'))!;
    const section = page.locator(`.article-body ${hash}`);
    await expect(
        section.getByRole('link', { name: /^Link to section:/ })
    ).toHaveAttribute('href', hash);
    await targetLink.click();
    await expect(page).toHaveURL(`${article}${hash}`);
    await expect(targetLink).toHaveAttribute('aria-current', 'location');
    await expect(section).toBeInViewport();
    await expect
        .poll(() => progress.evaluate((el: HTMLProgressElement) => el.value))
        .toBeGreaterThan(0);

    const code = page.locator('.code-block').first();
    await expect(code.getByText('JavaScript', { exact: true })).toBeVisible();
    await expect(code.getByText(/^\d+ lines$/)).toBeVisible();
    const copy = code.getByRole('button', { name: 'Copy code' });
    await copy.click();
    await expect(copy).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        await code.locator('code').textContent()
    );
    await page.getByRole('button', { name: 'Copy link' }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        `https://hultman.dev${article}`
    );

    await page.evaluate(() =>
        Object.defineProperty(navigator.clipboard, 'writeText', {
            value: () =>
                Promise.reject(new DOMException('Denied', 'NotAllowedError')),
        })
    );
    await copy.click();
    await expect(copy).toHaveText('Select code to copy');

    const related = page.getByRole('region', { name: 'More writing' });
    await expect(
        related.getByRole('heading', { level: 3 }).first()
    ).toBeVisible();
    await expect(
        related.getByRole('list', { name: 'Topics' }).first()
    ).toBeVisible();
    const next = related.getByRole('link').first();
    const href = (await next.getAttribute('href'))!;
    expect(href).not.toBe(article);
    await next.click();
    await expect(page).toHaveURL(href);
});

test('compact article outline expands with the keyboard and keeps jump targets clear of the header', async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(article);
    const summary = page.locator('summary').filter({ hasText: 'On this page' });
    await expect(summary).toBeVisible();
    const toc = page.getByRole('navigation', { name: 'On this page' });
    await expect(toc).toHaveCount(0);
    await summary.focus();
    await page.keyboard.press('Enter');
    const link = toc.getByRole('link').first();
    await expect(link).toBeVisible();
    const hash = (await link.getAttribute('href'))!;
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${article}${hash}`);
    const target = page.locator(`.article-body ${hash}`);
    const header = page.locator('.site-header');
    await expect(target).toBeInViewport();
    expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(
        (await header.boundingBox())!.height
    );
    await expectNoOverflow(page);
});
