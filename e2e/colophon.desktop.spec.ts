import { expect, test } from '@playwright/test';

test.use({ timezoneId: 'Asia/Tokyo' });

test('the server colophon has no clock; the browser shows and updates Vancouver time', async ({
    page,
    request,
}) => {
    const response = await request.get('/');
    expect(await response.text()).toContain(
        '<p class="footer-colophon">Made by hand in Vancouver</p>'
    );

    await page.clock.install({ time: new Date('2025-07-01T22:19:00Z') });
    await page.clock.pauseAt(new Date('2025-07-01T22:19:55Z'));
    await page.goto('/');
    const colophon = page.getByText('Made by hand in Vancouver');
    const clock = colophon.locator('time');
    await expect(clock).toHaveText('3:19 PM PT');
    await page.clock.fastForward(60_000);
    await expect(clock).toHaveText('3:20 PM PT');
});

test('the about, contact and article sign-offs are decorative and do not print', async ({
    page,
}) => {
    for (const path of [
        '/about',
        '/contact',
        '/blog/ai-assisted-development-at-kopperfield',
    ]) {
        await page.emulateMedia({ media: 'screen' });
        await page.goto(path);
        const mark = page.locator('.signature-mark');
        await expect(mark).toBeVisible();
        await expect(mark).toHaveAttribute('aria-hidden', 'true');
        if (path.startsWith('/blog/')) {
            await expect(
                page.locator('.article-signoff').getByRole('link', {
                    name: 'write me a note',
                })
            ).toHaveAttribute('href', '/contact');
        }
        await page.emulateMedia({ media: 'print' });
        await expect(mark).toBeHidden();
    }
});
