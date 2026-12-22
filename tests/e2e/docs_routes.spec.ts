import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-150 / REQ-MONO-042: Documentation under /docs.
 * REQ-SITE-151: Legacy root docs paths redirect to /docs/*.
 */

test.describe('docs route prefix (SITE-150/151)', () => {
  test('Docs nav targets /docs and serves documentation', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('nav-docs')).toHaveAttribute('href', '/docs');
    await page.getByTestId('nav-docs').click();
    await expect(page).toHaveURL(/\/docs\/?$/);
    await expect(page.locator('main')).toBeVisible();
  });

  test('adapters docs live under /docs/adapters', async ({ page }) => {
    const resp = await page.goto('/docs/adapters');
    expect(resp?.status()).toBe(200);
    await expect(page.locator('main')).toContainText(/adapter/i);
  });

  test('legacy /adapters redirects to /docs/adapters', async ({ page }) => {
    await page.goto('/adapters');
    await expect(page).toHaveURL(/\/docs\/adapters\/?$/);
  });

  test('legacy /installation redirects to /docs/installation', async ({ page }) => {
    await page.goto('/installation');
    await expect(page).toHaveURL(/\/docs\/installation\/?$/);
  });

  test('account remains a top-level product route', async ({ page }) => {
    await page.goto('/account');
    await expect(page).toHaveURL(/\/login\?next=/);
  });

  test('docs under /docs (SITE-150)', async ({ page }) => {
    const docs = await page.goto('/docs');
    expect(docs?.status()).toBe(200);
    await expect(page).toHaveURL(/\/docs\/?$/);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('main')).toContainText(/RTMX|documentation|install/i);

    for (const path of ['/docs/adapters', '/docs/installation', '/docs/quickstart']) {
      const resp = await page.goto(path);
      expect(resp?.status(), path).toBe(200);
      await expect(page).toHaveURL(new RegExp(`${path.replaceAll('/', '\\/')}\\/?$`));
      await expect(page.locator('main')).toBeVisible();
    }

    await page.goto('/account');
    await expect(page).not.toHaveURL(/\/docs\//);
    await expect(page).toHaveURL(/\/(account|login)/);

    const checkout = await page.goto('/checkout');
    expect(checkout?.status()).toBe(200);
    await expect(page).toHaveURL(/\/checkout\/?(\?|$)/);
    await expect(page).not.toHaveURL(/\/docs\//);

    const billing = await page.goto('/billing/manage');
    expect(billing?.status()).toBe(200);
    await expect(page).toHaveURL(/\/billing\/manage\/?$/);
    await expect(page).not.toHaveURL(/\/docs\//);

    await page.goto('/');
    const docsNav = page.getByTestId('nav-docs');
    await expect(docsNav).toHaveAttribute('href', '/docs');
    await docsNav.click();
    await expect(page).toHaveURL(/\/docs\/?$/);
    await expect(page.locator('main')).toBeVisible();

    await page.goto('/docs');
    await expect(page).toHaveURL(/\/docs\/?$/);
    await page.goto('/account');
    await expect(page).not.toHaveURL(/\/docs\/?$/);
    await expect(page).toHaveURL(/\/login\?next=/);
    await expect(page.getByTestId('nav-docs')).toHaveAttribute('href', '/docs');
  });
});
