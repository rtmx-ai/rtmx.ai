import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-023: Competitive comparison vs Jira, Linear, and GitHub Projects.
 */

test.describe('SITE-023 competitive comparison', () => {
  test('SITE-023 AC1 comparison page exists', async ({ page }) => {
    const resp = await page.goto('/docs/guides/compare');
    expect(resp?.ok()).toBeTruthy();
    await expect(page.getByRole('heading', { name: 'RTMX vs Other Tools' })).toBeVisible();
  });

  test('SITE-023 AC2 compare page positions Jira Linear GitHub Projects', async ({ page }) => {
    await page.goto('/docs/guides/compare');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: 'RTMX vs Jira' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'RTMX vs Linear' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'RTMX vs GitHub Projects' })).toBeVisible();
    await expect(main).toContainText('Use Jira for sprint planning');
    await expect(main).toContainText('Use Linear for day-to-day issue tracking');
    await expect(main).toContainText('Use GitHub Projects for PR/issue workflow');
  });

  test('SITE-023 AC3 summary table names Jira Linear GitHub Projects', async ({ page }) => {
    await page.goto('/docs/guides/compare');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: 'Summary' })).toBeVisible();
    const table = main.locator('table').last();
    await expect(table).toContainText('Jira, Linear');
    await expect(table).toContainText('GitHub Projects');
    await expect(table).toContainText('RTMX');
    await expect(main).toContainText('traceability layer, not a replacement for project management');
  });

  test('competitive comparison (SITE-023)', async ({ page }) => {
    const resp = await page.goto('/docs/guides/compare');
    expect(resp?.ok()).toBeTruthy();
    const main = page.locator('main');
    await expect(page.getByRole('heading', { name: 'RTMX vs Other Tools' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'RTMX vs Jira' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'RTMX vs Linear' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'RTMX vs GitHub Projects' })).toBeVisible();
    await expect(main.locator('table').last()).toContainText('GitHub Projects');
  });
});



