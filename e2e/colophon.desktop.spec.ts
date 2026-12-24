import { expect, test } from '@playwright/test';

test.use({ timezoneId: 'Asia/Tokyo' });

test('the server colophon has no clock; the browser shows and updates Vancouver time', async ({
    page,
    request,
}) => {
    const response = await request.get('/');
    expect(await response.text()).toContain(
        '<p class="footer-colophon">Built by hand in Vancouver. Mostly.</p>'
    );

    await page.clock.install({ time: new Date('2025-07-01T22:19:00Z') });
    await page.clock.pauseAt(new Date('2025-07-01T22:19:55Z'));
    await page.goto('/');
    const colophon = page.getByText('Built by hand in Vancouver. Mostly.');
    await expect(colophon.locator('..').locator('.ink-rule')).toHaveAttribute(
        'aria-hidden',
        'true'
    );
    const clock = colophon.locator('time');
    await expect(clock).toHaveText('3:19 PM PT');
    await page.clock.fastForward(60_000);
    await expect(clock).toHaveText('3:20 PM PT');
});

test('the signature marks are decorative and do not print', async ({
    page,
}) => {
    for (const path of [
        '/about',
        '/contact',
        '/guides',
        '/guides/proof-of-work',
        '/blog/ai-assisted-development-at-kopperfield',
    ]) {
        await page.emulateMedia({ media: 'screen' });
        await page.goto(path);
        const mark = page.locator('.signature-mark');
        await expect(mark).toBeVisible();
        await expect(mark).toHaveAttribute('aria-hidden', 'true');
        if (path.startsWith('/blog/')) {
            await expect(page.locator('.article-signoff p')).toHaveText(
                'Disagree? Good. Tell me.'
            );
            await expect(
                page.locator('.article-signoff').getByRole('link', {
                    name: 'Tell me.',
                })
            ).toHaveAttribute('href', '/contact');
        }
        await page.emulateMedia({ media: 'print' });
        await expect(mark).toBeHidden();
    }
});

test('the home ledger links to the guides and keeps chapter order', async ({
    page,
}) => {
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main.locator('.ledger-index')).toHaveText(['01', '02', '03']);
    await expect(
        main.getByRole('link', { name: 'consulting', exact: true })
    ).toHaveAttribute('href', '/consulting');
    const grain = () =>
        page.locator('.site-shell').evaluate((shell) => {
            const style = getComputedStyle(shell, '::before');
            return {
                pointerEvents: style.pointerEvents,
                display: style.display,
            };
        });
    expect((await grain()).pointerEvents).toBe('none');
    await page.emulateMedia({ media: 'print' });
    expect((await grain()).display).toBe('none');
    await page.emulateMedia({ media: 'screen' });
    await main
        .getByRole('link', { name: 'guides on building with AI agents' })
        .click();
    await expect(page).toHaveURL('/guides');
});
