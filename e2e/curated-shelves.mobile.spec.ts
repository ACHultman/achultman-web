import { expect, test } from '@playwright/test';

test('the Bookmarks heading reflows at 200% text size', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/bookmarks');
    await page.evaluate(() =>
        document.documentElement.style.setProperty(
            'font-size',
            '200%',
            'important'
        )
    );
    await expect(page.locator('html')).toHaveCSS('font-size', '32px');
    await page.evaluate(() => document.fonts.ready);

    const heading = page.getByRole('heading', { level: 1, name: 'Bookmarks' });
    await expect(heading).toBeVisible();
    await expect(heading).toHaveCSS('font-size', '80px');
    const layout = await heading.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const lines = Array.from(range.getClientRects());
        const bounds = element.getBoundingClientRect();
        const hero = element.closest('header')!.getBoundingClientRect();
        return {
            lines: lines.length,
            fits: lines.every(
                ({ left, right, top, bottom }) =>
                    left >= bounds.left - 1 &&
                    right <= bounds.right + 1 &&
                    top >= hero.top - 1 &&
                    bottom <= hero.bottom + 1
            ),
            scrollWidth: document.documentElement.scrollWidth,
        };
    });
    expect(layout.lines).toBeLessThanOrEqual(2);
    expect(layout.fits).toBe(true);
    expect(layout.scrollWidth).toBeLessThanOrEqual(390);
});
