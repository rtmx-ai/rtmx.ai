import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-178: Privacy/Terms legal meta names RTMX Sync and related services.
 */

test.describe('SITE-178 legal meta Sync naming', () => {
  test('SITE-178 AC1 privacy legal meta names RTMX Sync', async ({ page }) => {
    const resp = await page.goto('/privacy');
    expect(resp?.ok()).toBeTruthy();
    await expect(page.locator('.legal-meta')).toContainText('RTMX Sync and related services');
    await expect(page.locator('.legal-meta')).toContainText('open-source RTMX CLI and hosted Sync');
  });

  test('SITE-178 AC2 terms legal meta names RTMX Sync', async ({ page }) => {
    const resp = await page.goto('/terms');
    expect(resp?.ok()).toBeTruthy();
    await expect(page.locator('.legal-meta')).toContainText('RTMX Sync and related services');
    await expect(page.locator('.legal-meta')).toContainText('open-source RTMX CLI and hosted Sync');
  });

  test('SITE-178 AC3 legal meta omits Requirements Traceability Matrix service', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.locator('.legal-meta')).not.toContainText('Requirements Traceability Matrix service');
    await expect(page.locator('main')).not.toContainText('Requirements Traceability Matrix service');
    await page.goto('/terms');
    await expect(page.locator('.legal-meta')).not.toContainText('Requirements Traceability Matrix service');
    await expect(page.locator('main')).not.toContainText('Requirements Traceability Matrix service');
  });

  test('legal meta Sync naming (SITE-178)', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.locator('.legal-meta')).toContainText('RTMX Sync and related services');
    await expect(page.locator('.legal-meta')).not.toContainText('Requirements Traceability Matrix service');
    await page.goto('/terms');
    await expect(page.locator('.legal-meta')).toContainText('RTMX Sync and related services');
    await expect(page.locator('.legal-meta')).not.toContainText('Requirements Traceability Matrix service');
  });
});
