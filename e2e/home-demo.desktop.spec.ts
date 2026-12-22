import { expect, test } from '@playwright/test';

test('the coding agent trace plays on screen and supports pause, step, reset, and resume', async ({
    page,
}) => {
    await page.goto('/');
    const demo = page.getByRole('region', {
        name: 'How an AI patch earns trust.',
    });
    const progress = demo.getByText(/^Step \d+ of \d+$/);
    const initial = /^Step 1 of /;
    const traceHeading = demo.getByRole('heading', {
        name: 'Coding agent trace',
    });
    await expect(traceHeading).toBeVisible();
    await expect(progress).toHaveText(initial);
    await traceHeading.scrollIntoViewIfNeeded();
    await expect(progress).not.toHaveText(initial);

    await demo.getByRole('button', { name: 'Pause' }).click();
    await expect(demo.getByRole('button', { name: 'Play' })).toBeVisible();
    const pausedProgress = await progress.textContent();
    await page.clock.install();
    await page.clock.runFor(3500);
    await expect(progress).toHaveText(pausedProgress!);

    await demo.getByRole('button', { name: 'Reset' }).click();
    await expect(progress).toHaveText(initial);
    await demo.getByRole('button', { name: 'Next step' }).focus();
    await page.keyboard.press('Enter');
    await expect(progress).toHaveText(/^Step 2 of /);
    await expect(demo.getByText('read_file · src/report.ts')).toBeVisible();

    await demo.getByRole('button', { name: 'Play' }).click();
    for (const step of [3, 4, 5]) {
        await page.clock.runFor(3100);
        await expect(progress).toHaveText(`Step ${step} of 5`);
    }
    await expect(
        demo.getByRole('button', { name: 'Next step' })
    ).toBeDisabled();
    await demo.getByRole('button', { name: 'Replay' }).click();
    await expect(progress).toHaveText(initial);
    await expect(demo.getByRole('button', { name: 'Pause' })).toBeVisible();

    await expect(
        demo.getByRole('link', { name: 'How I use AI at work' })
    ).toHaveAttribute('href', '/blog/ai-assisted-development-at-kopperfield');
    await demo.getByRole('link', { name: 'Explore all six tools' }).click();
    await expect(page).toHaveURL('/tools');
});

test('reduced motion keeps the trace manual from failing test to human review', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install();
    await page.goto('/');
    const demo = page.getByRole('region', {
        name: 'How an AI patch earns trust.',
    });
    await demo
        .getByRole('heading', { name: 'Coding agent trace' })
        .scrollIntoViewIfNeeded();
    await expect(
        demo.getByRole('button', { name: /^(play|pause|replay)$/i })
    ).toHaveCount(0);
    await page.clock.runFor(3500);
    await expect(demo.getByText('Step 1 of 5', { exact: true })).toBeVisible();
    const next = demo.getByRole('button', { name: 'Next step' });
    await next.click();
    await expect(demo.getByText('Step 2 of 5', { exact: true })).toBeVisible();
    await next.click();
    await expect(
        demo.getByText('FAIL tied rows ignore input order')
    ).toBeVisible();
    await next.click();
    await expect(demo.getByText('+ a.id - b.id')).toBeVisible();
    await expect(demo.getByText('Locked · checks pending')).toBeVisible();
    await next.click();
    await expect(
        demo.getByText('PASS tied rows ignore input order')
    ).toBeVisible();
    await expect(demo.getByText('Awaiting human review')).toBeVisible();
    await expect(demo.getByText('Verify', { exact: true })).toHaveAttribute(
        'aria-current',
        'step'
    );
});
