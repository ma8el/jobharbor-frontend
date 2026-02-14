import { expect, test } from '@playwright/test';

test('basic flow: list jobs, search, and open job detail', async ({ page }) => {
  await page.route('**/jobs?**', async (route) => {
    if (route.request().resourceType() === 'document') {
      await route.fallback();
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        items: [
          {
            id: '11111111-1111-1111-1111-111111111111',
            source: 'LinkedIn',
            title: 'Frontend Engineer',
            company: 'Acme Corp',
            location: 'Remote',
            url: 'https://example.com/jobs/1',
            tags: ['vue', 'typescript'],
            posted_at: '2026-02-01T10:00:00Z',
            ingested_at: '2026-02-01T12:00:00Z',
          },
        ],
        total: 1,
        limit: 20,
        offset: 0,
        page: 1,
        pages: 1,
        has_next: false,
        has_prev: false,
      }),
    });
  });

  await page.route('**/jobs/11111111-1111-1111-1111-111111111111', async (route) => {
    if (route.request().resourceType() === 'document') {
      await route.fallback();
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: '11111111-1111-1111-1111-111111111111',
        source: 'LinkedIn',
        title: 'Frontend Engineer',
        company: 'Acme Corp',
        location: 'Remote',
        url: 'https://example.com/jobs/1',
        tags: ['vue', 'typescript'],
        posted_at: '2026-02-01T10:00:00Z',
        ingested_at: '2026-02-01T12:00:00Z',
      }),
    });
  });

  await page.route('**/jobs/22222222-2222-2222-2222-222222222222', async (route) => {
    if (route.request().resourceType() === 'document') {
      await route.fallback();
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: '22222222-2222-2222-2222-222222222222',
        source: 'Indeed',
        title: 'Senior Frontend Engineer',
        company: 'Globex',
        location: 'Berlin',
        url: 'https://example.com/jobs/2',
        tags: ['vue', 'typescript'],
        posted_at: '2026-02-03T10:00:00Z',
        ingested_at: '2026-02-03T12:00:00Z',
      }),
    });
  });

  await page.goto('/jobs');

  await expect(page.getByRole('heading', { name: 'Jobs' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Frontend Engineer' })).toBeVisible();

  await page.getByLabel('Search').fill('Frontend');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('heading', { name: 'Frontend Engineer' })).toBeVisible();

  await page.getByRole('link', { name: /Frontend Engineer/i }).click();

  await expect(page).toHaveURL(/\/jobs\/11111111-1111-1111-1111-111111111111/);
  await expect(page.getByRole('heading', { name: 'Frontend Engineer' })).toBeVisible();
  await expect(page.getByText('Acme Corp')).toBeVisible();

  await page.goto('/jobs/22222222-2222-2222-2222-222222222222');
  await expect(page.getByRole('heading', { name: 'Senior Frontend Engineer' })).toBeVisible();
  await expect(page.getByText('Globex')).toBeVisible();
});
