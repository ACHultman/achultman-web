import { expect, test } from '@playwright/test';

test.describe('curated shelves in the standalone preview', () => {
    test.skip(
        process.env.NOTION_PREVIEW_MODE !== 'true' ||
            Boolean(
                process.env.NOTION_API_KEY ||
                process.env.NOTION_DATABASE_ID_BOOKS ||
                process.env.NOTION_DATABASE_ID_BOOKMARKS
            ),
        'Uses the standalone shelf fixtures'
    );

    test('books combine title and author search with the author filter', async ({
        page,
    }) => {
        await page.goto('/books');
        const search = page.getByRole('searchbox', { name: 'Search books' });
        const author = page.getByRole('combobox', { name: 'Author' });
        const status = page.getByRole('status');
        const title = page.getByRole('link', {
            name: 'Designing Data-Intensive Applications',
        });

        await expect(status).toHaveText('6 books');
        await expect(page.getByText('From the shelf')).toBeVisible();
        await search.fill('kleppmann applications');
        await expect(status).toHaveText('1 book found');
        await expect(title).toHaveAttribute(
            'href',
            'https://dataintensive.net/'
        );

        await author.selectOption('Martin Fowler');
        await expect(status).toHaveText('0 books found · Martin Fowler');
        await expect(
            page.getByRole('heading', { name: 'Nothing on this shelf matches' })
        ).toBeVisible();
        await expect(title).toHaveCount(0);
        await page
            .getByRole('button', { name: 'Clear filters' })
            .press('Enter');
        await expect(search).toHaveValue('');
        await expect(author).toHaveValue('');
        await expect(status).toHaveText('6 books');
    });

    test('bookmarks search across domains and topics', async ({ page }) => {
        await page.goto('/bookmarks');
        const status = page.getByRole('status');
        const search = page.getByRole('searchbox', {
            name: 'Search bookmarks',
        });
        const engineering = page.getByRole('button', {
            name: 'Engineering',
            exact: true,
        });
        await expect(page.getByText('From the desk')).toBeVisible();
        await engineering.press('Space');
        await expect(engineering).toHaveAttribute('aria-pressed', 'true');
        await expect(status).toContainText('Engineering');

        await search.fill('a11yproject.com checklist');
        await expect(status).toHaveText('0 bookmarks found · Engineering');
        await page
            .getByRole('combobox', { name: 'Topic' })
            .selectOption('Accessibility');
        await expect(engineering).toHaveAttribute('aria-pressed', 'false');
        await expect(status).toHaveText('1 bookmark found · Accessibility');
        await expect(
            page.getByRole('link', { name: 'The A11Y Project Checklist' })
        ).toHaveAttribute('href', 'https://www.a11yproject.com/checklist/');

        await page
            .getByRole('button', { name: 'All', exact: true })
            .press('Space');
        await expect(search).toHaveValue('a11yproject.com checklist');
        await expect(status).toHaveText('1 bookmark found');
        await page.getByRole('button', { name: 'Clear filters' }).click();
        await expect(page.getByText('From the desk')).toBeVisible();
    });

    test('bookmarks disclose more results and filter topics beyond the first page', async ({
        page,
    }) => {
        await page.goto('/bookmarks');
        const status = page.getByRole('status');
        const localFirst = page.getByRole('link', {
            name: 'Local-first Software',
        });
        const more = page.getByRole('button', { name: 'Show more bookmarks' });
        await expect(status).toHaveText('13 bookmarks · Showing 12');
        await expect(localFirst).toHaveCount(0);
        await more.press('Enter');
        await expect(status).toHaveText('13 bookmarks');
        await expect(
            page
                .locator('li:focus')
                .getByRole('link', { name: 'Local-first Software' })
        ).toBeVisible();
        await expect(more).toHaveCount(0);

        await expect(
            page.getByRole('button', { name: 'Data ownership' })
        ).toHaveCount(0);
        await page
            .getByRole('combobox', { name: 'Topic' })
            .selectOption('Data ownership');
        await expect(status).toHaveText('1 bookmark found · Data ownership');
        await expect(localFirst).toBeVisible();
        await page.getByRole('button', { name: 'Clear filters' }).click();
        await expect(status).toHaveText('13 bookmarks · Showing 12');
    });
});
