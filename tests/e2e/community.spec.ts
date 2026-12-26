import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-022: Community channels for support and engagement.
 * Shipped channels are GitHub Issues, Releases, and email.
 * Historical notes mentioned Discussions or Discord; those are not the shipped IA.
 */

test.describe('SITE-022 community links', () => {
  test('SITE-022 AC1 home footer shows community links', async ({ page }) => {
    const resp = await page.goto('/');
    expect(resp?.ok()).toBeTruthy();
    const nav = page.locator('nav.footer-community[aria-label="Community links"]');
    await expect(nav).toBeVisible();
    await expect(nav.getByRole('link', { name: 'GitHub Issues' })).toHaveAttribute(
      'href',
      'https://github.com/rtmx-ai/rtmx/issues',
    );
    await expect(nav.getByRole('link', { name: 'Releases' })).toHaveAttribute(
      'href',
      'https://github.com/rtmx-ai/rtmx/releases',
    );
    await expect(nav.getByRole('link', { name: 'dev@rtmx.ai' })).toHaveAttribute(
      'href',
      'mailto:dev@rtmx.ai',
    );
  });

  test('SITE-022 AC2 docs sidebar Community lists Issues and Releases', async ({ page }) => {
    const resp = await page.goto('/docs/');
    expect(resp?.ok()).toBeTruthy();
    const sidebar = page.locator('#starlight__sidebar');
    await expect(sidebar.getByText('Community', { exact: true })).toBeVisible();
    await expect(sidebar.getByRole('link', { name: 'Issues' })).toHaveAttribute(
      'href',
      'https://github.com/rtmx-ai/rtmx/issues',
    );
    await expect(sidebar.getByRole('link', { name: 'Releases' })).toHaveAttribute(
      'href',
      'https://github.com/rtmx-ai/rtmx/releases',
    );
  });

  test('community links (SITE-022)', async ({ page }) => {
    await page.goto('/');
    const home = page.locator('nav.footer-community[aria-label="Community links"]');
    await expect(home.getByRole('link', { name: 'GitHub Issues' })).toBeVisible();
    await expect(home.getByRole('link', { name: 'Releases' })).toBeVisible();
    await expect(home.getByRole('link', { name: 'dev@rtmx.ai' })).toBeVisible();
    await page.goto('/pricing');
    const pricing = page.locator('nav.footer-community[aria-label="Community links"]');
    await expect(pricing.getByRole('link', { name: 'GitHub Issues' })).toBeVisible();
    await page.goto('/docs/');
    const sidebar = page.locator('#starlight__sidebar');
    await expect(sidebar.getByRole('link', { name: 'Issues' })).toBeVisible();
    await expect(sidebar.getByRole('link', { name: 'Releases' })).toBeVisible();
  });
});
