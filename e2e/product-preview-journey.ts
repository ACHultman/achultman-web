import { expect, type Locator, type Page } from '@playwright/test';

export async function tryProductPreviews(page: Page, touch = false) {
    const activate = (control: Locator) =>
        touch ? control.tap() : control.press('Enter');
    const policyViolations: string[] = [];
    page.on('console', (message) => {
        if (
            message.type() === 'error' &&
            message.text().includes('Content Security Policy')
        ) {
            policyViolations.push(message.text());
        }
    });
    const response = await page.goto('/work/property-intelligence');
    expect(response?.headers()['content-security-policy']).toContain(
        "frame-src 'none'"
    );

    const tenurel = page.getByRole('group', { name: 'Tenurel preview' });
    await expect(tenurel).toContainText('$2,655');
    const property = tenurel.getByLabel('Choose a property');
    await property.selectOption({ label: 'Cedar House · Unit 104' });
    await expect(tenurel).toContainText('$2,295');
    await activate(tenurel.getByText('Read source evidence', { exact: true }));
    await expect(
        tenurel.getByText('Sample listing, parking section')
    ).toBeVisible();
    await expect(
        tenurel.getByText('Ask for the parking allocation in writing.')
    ).toBeVisible();

    await page.goto('/work/parallax-studio');
    const parallax = page.getByRole('group', {
        name: 'Parallax Studio preview',
    });
    const prompt = parallax.getByLabel('Choose a prompt');
    const render = parallax.getByRole('button', { name: 'Render sample' });
    await prompt.selectOption({ label: 'Push in on a city after dark.' });
    await activate(render);
    await expect(parallax.getByRole('status')).toHaveText(
        'Midnight skyline · Ready'
    );
    await expect(
        parallax.getByRole('img', { name: 'Illustrated city skyline at night' })
    ).toBeVisible();
    await activate(parallax.getByRole('button', { name: 'Play motion' }));
    await activate(parallax.getByRole('button', { name: 'Pause motion' }));
    await expect(
        parallax.getByRole('button', { name: 'Play motion' })
    ).toBeEnabled();

    await page.goto('/work/earbud');
    const earbud = page.getByRole('group', { name: 'Earbud preview' });
    await expect(earbud.getByRole('status')).toContainText('70 dB SPL');
    await earbud.getByLabel('Calibration profile').selectOption({
        label: 'In-ear monitors',
    });
    await expect(earbud.getByRole('status')).toContainText('80 dB SPL');
    const slider = earbud.getByRole('slider', { name: 'Sample gain' });
    if (touch) {
        await slider.scrollIntoViewIfNeeded();
        const box = await slider.boundingBox();
        await slider.tap({
            position: { x: box!.width - 2, y: box!.height / 2 },
        });
    } else {
        await slider.press('End');
    }
    await expect(slider).toHaveAttribute('aria-valuetext', '6 dB');
    await expect(earbud.getByRole('status')).toContainText('96 dB SPL');
    await expect(earbud.getByRole('status')).toContainText('79.4% dose');
    expect(policyViolations).toEqual([]);
}
