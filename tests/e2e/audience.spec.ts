import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-017: Audience-specific entry points for developers, enterprise, and defense.
 * Current paths live under /docs/guides/. Historical /for/* paths are not the shipped IA.
 */

test.describe('SITE-017 audience pages', () => {
  test('SITE-017 AC1 developers audience page exists', async ({ page }) => {
    const resp = await page.goto('/docs/guides/for-developers');
    expect(resp?.ok()).toBeTruthy();
    await expect(page.getByRole('heading', { name: 'RTMX for Developers' })).toBeVisible();
    await expect(page.locator('main')).toContainText('from the terminal');
  });

  test('SITE-017 AC2 enterprise audience page exists', async ({ page }) => {
    const resp = await page.goto('/docs/guides/for-enterprise');
    expect(resp?.ok()).toBeTruthy();
    await expect(page.getByRole('heading', { name: 'RTMX for Enterprise' })).toBeVisible();
    await expect(page.locator('main')).toContainText('Identity and Access');
    await expect(page.locator('main')).toContainText('managed / self-managed / air-gapped Sync');
  });

  test('SITE-017 AC3 defense audience page exists', async ({ page }) => {
    const resp = await page.goto('/docs/guides/for-defense');
    expect(resp?.ok()).toBeTruthy();
    await expect(page.getByRole('heading', { name: 'RTMX for Defense & Government' })).toBeVisible();
    await expect(page.locator('main')).toContainText('air-gapped environments');
    await expect(page.locator('main')).toContainText('Air-Gap Ready');
  });

  test('audience pages (SITE-017)', async ({ page }) => {
    await page.goto('/docs/');
    await expect(page.getByRole('link', { name: 'For Developers' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'For Enterprise' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'For Defense & Gov' })).toBeVisible();
    await page.goto('/docs/guides/for-developers');
    await expect(page.getByRole('heading', { name: 'RTMX for Developers' })).toBeVisible();
    await page.goto('/docs/guides/for-enterprise');
    await expect(page.getByRole('heading', { name: 'RTMX for Enterprise' })).toBeVisible();
    await page.goto('/docs/guides/for-defense');
    await expect(page.getByRole('heading', { name: 'RTMX for Defense & Government' })).toBeVisible();
  });
});



