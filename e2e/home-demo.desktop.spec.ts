import { expect, test } from '@playwright/test';

test('the coding agent trace plays on screen and supports pause, step, reset, and resume', async ({
    page,
}) => {
    await page.goto('/work');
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
    await page.goto('/work');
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

for (const width of [320, 390]) {
    test(`autoplay waits for the trace output to enter view at ${width}px`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 720 });
        await page.clock.install();
        await page.goto('/work');
        const demo = page.getByRole('region', {
            name: 'How an AI patch earns trust.',
        });
        const output = demo.locator('pre');
        const hideOutputBelowViewport = () =>
            output.evaluate((node) => {
                window.scrollTo({
                    top:
                        window.scrollY +
                        node.getBoundingClientRect().top -
                        window.innerHeight -
                        12,
                    behavior: 'instant',
                });
            });

        await expect(demo.getByRole('button', { name: 'Pause' })).toBeVisible();
        await hideOutputBelowViewport();
        await expect(
            demo.getByRole('heading', { name: 'Coding agent trace' })
        ).toBeInViewport();
        await expect(output).not.toBeInViewport();
        await page.clock.runFor(3500);
        await expect(
            demo.getByText('Step 1 of 5', { exact: true })
        ).toBeVisible();

        await output.scrollIntoViewIfNeeded();
        await expect(output).toBeInViewport({ ratio: 0.5 });
        await page.clock.runFor(3500);
        await expect(
            demo.getByText('Step 2 of 5', { exact: true })
        ).toBeVisible();

        await hideOutputBelowViewport();
        await expect(output).not.toBeInViewport();
        await page.clock.runFor(3500);
        await expect(
            demo.getByText('Step 2 of 5', { exact: true })
        ).toBeVisible();
    });
}

test('all three trace controls stay on one row throughout playback at 320px', async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto('/work');
    const demo = page.getByRole('region', {
        name: 'How an AI patch earns trust.',
    });
    await demo.getByRole('button', { name: 'Pause' }).click();
    await demo.getByRole('button', { name: 'Reset' }).click();
    const next = demo.getByRole('button', { name: 'Next step' });

    const controlsTop = () =>
        demo.evaluate((section) => {
            const { top } = section.getBoundingClientRect();
            return Array.from(section.querySelectorAll('button'), (button) =>
                Math.round(button.getBoundingClientRect().top - top)
            );
        });
    const [rowTop] = await controlsTop();
    for (const step of [1, 2, 3, 4, 5]) {
        await expect(
            demo.getByText(`Step ${step} of 5`, { exact: true })
        ).toBeVisible();
        expect(await controlsTop()).toEqual([rowTop, rowTop, rowTop]);
        if (step < 5) await next.click();
    }
});

test.describe('320px mobile with reduced motion', () => {
    test.use({
        viewport: { width: 320, height: 720 },
        isMobile: true,
        hasTouch: true,
        reducedMotion: 'reduce',
    });

    for (const mode of ['light', 'dark']) {
        test(`the initial trace does not overflow in ${mode} mode`, async ({
            page,
        }) => {
            await page.addInitScript(
                (value) => localStorage.setItem('chakra-ui-color-mode', value),
                mode
            );
            await page.goto('/work');
            await expect(page.locator('body')).toHaveClass(
                new RegExp(`chakra-ui-${mode}`)
            );
            const demo = page.getByRole('region', {
                name: 'How an AI patch earns trust.',
            });
            await expect(
                demo.getByText('Step 1 of 5', { exact: true })
            ).toBeVisible();
            await page.evaluate(async () => {
                await document.fonts.ready;
            });
            expect(
                await page.evaluate(() => ({
                    width: document.documentElement.scrollWidth,
                    scale: window.visualViewport?.scale,
                }))
            ).toEqual({ width: 320, scale: 1 });
        });
    }

    test('merge status stays inside the trace panel at 200% text size', async ({
        page,
    }) => {
        await page.goto('/work');
        await page.addStyleTag({ content: 'html { font-size: 200%; }' });
        await expect(page.locator('html')).toHaveCSS('font-size', '32px');
        const demo = page.getByRole('region', {
            name: 'How an AI patch earns trust.',
        });
        const telemetry = demo.getByLabel('Simulated run telemetry');
        const assertStatusFits = async (label: string) => {
            const status = telemetry.getByText(label, { exact: true });
            await expect(status).toBeVisible();
            const { panelRight, textRight } = await status.evaluate((node) => {
                const panel = node.closest('dl')!.parentElement!;
                const range = document.createRange();
                range.selectNodeContents(node);
                return {
                    panelRight: panel.getBoundingClientRect().right,
                    textRight: Math.max(
                        ...Array.from(
                            range.getClientRects(),
                            (rect) => rect.right
                        )
                    ),
                };
            });
            expect(textRight).toBeLessThanOrEqual(panelRight);
        };

        await assertStatusFits('Locked · checks pending');
        const next = demo.getByRole('button', { name: 'Next step' });
        for (let step = 1; step < 5; step++) await next.click();
        await assertStatusFits('Awaiting human review');
    });
});
