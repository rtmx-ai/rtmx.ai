import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-005: Roadmap page with phase progress visualization.
 * Live WebSocket overlay is REQ-SITE-007.
 */

test.describe('SITE-005 roadmap page', () => {
  test('SITE-005 AC1 roadmap page exists', async ({ page }) => {
    const resp = await page.goto('/roadmap');
    expect(resp?.ok()).toBeTruthy();
    await expect(page.getByRole('heading', { name: 'Project Roadmap' })).toBeVisible();
  });

  test('SITE-005 AC2 phase progress visualization with status indicators', async ({ page }) => {
    await page.goto('/roadmap');
    await expect(page.locator('[data-sync="overall-pct"]')).toHaveText(/\d+%/);
    await expect(page.locator('[data-sync="overall-counts"]')).toHaveText(/\d+ of \d+ requirements/);
    const cards = page.locator('[data-sync-phase]');
    expect(await cards.count()).toBeGreaterThan(0);
    await expect(cards.first().locator('[data-sync="phase-bar"]')).toBeVisible();
    await expect(cards.first().locator('[data-sync="phase-stats"]')).toHaveText(/\d+\/\d+/);
    await expect(cards.first().locator('[data-sync="phase-badge"]')).toHaveText(/Complete|In Progress|Planned/i);
    await expect(page.locator('.legend')).toContainText('Complete');
    await expect(page.locator('.legend')).toContainText('In Progress');
    await expect(page.locator('.legend')).toContainText('Planned');
  });

  test('SITE-005 AC3 static baseline remains when live overlay is unconfigured', async ({ page }) => {
    await page.goto('/roadmap');
    await expect(page.getByRole('heading', { name: 'Project Roadmap' })).toBeVisible();
    await expect(page.locator('[data-sync="connection-status"]')).not.toHaveClass(/visible/);
    await expect(page.locator('[data-sync-phase]').first()).toBeVisible();
  });

  test('roadmap page (SITE-005)', async ({ page }) => {
    await page.goto('/roadmap');
    await expect(page.getByRole('heading', { name: 'Project Roadmap' })).toBeVisible();
    await expect(page.locator('[data-sync="overall-pct"]')).toBeVisible();
    expect(await page.locator('[data-sync-phase]').count()).toBeGreaterThan(0);
    await expect(page.locator('[data-sync="phase-badge"]').first()).toBeVisible();
  });
});
