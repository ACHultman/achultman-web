import { test, expect } from '@playwright/test';

test('Tools opens the catalog from the main navigation', async ({ page }) => {
    await page.goto('/');
    const tools = page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'Tools', exact: true });
    await tools.click();
    await expect(page).toHaveURL('/tools');
    await expect(tools).toHaveAttribute('aria-current', 'page');
});

test('Consulting opens the services page from the main navigation', async ({
    page,
}) => {
    await page.goto('/');
    const consulting = page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'Consulting', exact: true });
    await consulting.click();
    await expect(page).toHaveURL('/consulting');
    await expect(consulting).toHaveAttribute('aria-current', 'page');
});

test('should navigate to the writing page', async ({ page }) => {
    await page.goto('/');

    await page
        .getByRole('navigation')
        .getByRole('link', { name: 'Writing' })
        .click();

    await expect(page).toHaveURL('/blog');
    await expect(page.locator('h1')).toContainText('Working notes');
});

test('About exposes reading collections and the footer separates site links from profiles', async ({
    page,
}) => {
    await page.goto('/');
    await page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'About', exact: true })
        .click();
    for (const name of ['Books', 'Bookmarks']) {
        await page
            .locator('main')
            .getByRole('link', { name, exact: true })
            .click();
        await expect(page).toHaveURL(`/${name.toLowerCase()}`);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await page.goBack();
    }
    const site = page.getByRole('navigation', { name: 'More on this site' });
    await expect(site.getByRole('link')).toHaveText([
        'Consulting',
        'Résumé',
        'Tools',
        'Contact',
        'Privacy',
    ]);
    const profiles = page.getByRole('navigation', {
        name: 'Profiles',
    });
    await expect(profiles.getByRole('link')).toHaveCount(2);
    await site.getByRole('link', { name: 'Privacy' }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/privacy');
});

test('Guides lead from the main navigation to an article and its sections', async ({
    page,
}) => {
    await page.goto('/');
    const guides = page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'Guides', exact: true });
    await guides.click();
    await expect(page).toHaveURL('/guides');
    await page
        .getByRole('link', { name: 'Claude Code skills and hooks' })
        .click();
    await expect(page).toHaveURL('/guides/skills-and-hooks');
    await expect(guides).toHaveAttribute('aria-current', 'page');
    await page
        .getByRole('navigation', { name: 'On this page' })
        .getByRole('link', { name: 'Enforce with hooks' })
        .click();
    await expect(page).toHaveURL('/guides/skills-and-hooks#hooks');
    await expect(
        page.getByRole('heading', { name: 'Enforce with hooks' })
    ).toBeInViewport();
});
