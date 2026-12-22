import { expect, test } from '@playwright/test';

test('the home demo plays on screen and supports pause, step, reset, and resume', async ({
    page,
}) => {
    await page.goto('/');
    const demo = page.getByRole('region', { name: 'Algorithms in motion.' });
    const progress = demo.getByText(/^Step \d+ of \d+$/);
    const initial = /^Step 1 of /;
    await expect(
        demo.getByRole('heading', { name: 'Bubble sort' })
    ).toBeVisible();
    await demo.locator('svg[viewBox="0 0 350 146"]').scrollIntoViewIfNeeded();
    await expect(progress).not.toHaveText(initial);

    await demo.getByRole('button', { name: 'Pause' }).click();
    await expect(demo.getByRole('button', { name: 'Play' })).toBeVisible();
    await demo.getByRole('button', { name: 'Reset' }).click();
    await expect(progress).toHaveText(initial);
    await demo.getByRole('button', { name: 'Next step' }).focus();
    await page.keyboard.press('Enter');
    await expect(progress).toHaveText(/^Step 2 of /);
    await expect(demo.getByText(/^Comparing 24 and 45/)).toBeVisible();

    await demo.getByRole('button', { name: 'Play' }).click();
    await expect(progress).not.toHaveText(/^Step 2 of /);
    await demo.getByRole('link', { name: 'Open sorting tool' }).click();
    await expect(page).toHaveURL('/tools/sorting');
});

test('reduced motion skips autoplay but still allows manual exploration', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install();
    await page.goto('/');
    const demo = page.getByRole('region', { name: 'Algorithms in motion.' });
    await demo.locator('svg[viewBox="0 0 350 146"]').scrollIntoViewIfNeeded();
    await expect(
        demo.getByRole('button', { name: /^(play|pause)$/i })
    ).toHaveCount(0);
    await page.clock.runFor(2000);
    await expect(demo.getByText(/^Step 1 of /)).toBeVisible();
    await demo.getByRole('button', { name: 'Next step' }).click();
    await expect(demo.getByText(/^Step 2 of /)).toBeVisible();
});
