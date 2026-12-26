import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-024: Header navigation is a proper Astro component.
 */

test.describe('SITE-024 header nav component', () => {
  test('SITE-024 AC1 Header override renders HeaderNav', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('header-nav')).toBeVisible();
    await expect(page.getByTestId('nav-sync')).toBeVisible();
  });

  test('SITE-024 AC2 docs header renders HeaderNav', async ({ page }) => {
    await page.goto('/docs/');
    await expect(page.getByTestId('header-nav')).toBeVisible();
    await expect(page.getByTestId('nav-docs')).toHaveAttribute('href', '/docs');
  });

  test('SITE-024 AC3 HeaderNav lists Sync Docs Blog Pricing', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByTestId('header-nav');
    const hrefs = await nav.locator('a.header-nav-link').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href')),
    );
    expect(hrefs).toEqual(['/sync', '/docs', '/docs/blog', '/pricing']);
    await expect(nav.getByTestId('nav-sync')).toHaveText('Sync');
    await expect(nav.getByTestId('nav-docs')).toHaveText('Docs');
    await expect(nav.getByTestId('nav-blog')).toHaveText('Blog');
    await expect(nav.getByTestId('nav-pricing')).toHaveText('Pricing');
  });

  test('header nav component (SITE-024)', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('header-nav')).toBeVisible();
    await page.goto('/docs/');
    await expect(page.getByTestId('header-nav')).toBeVisible();
    const hrefs = await page.getByTestId('header-nav').locator('a.header-nav-link').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href')),
    );
    expect(hrefs).toEqual(['/sync', '/docs', '/docs/blog', '/pricing']);
  });
});
