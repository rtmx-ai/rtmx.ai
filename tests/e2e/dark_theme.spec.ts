import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-SITE-006: Website uses dark mode by default.
 */

test.describe('SITE-006 dark theme default', () => {
  test('SITE-006 AC1 dark theme is active by default', async ({ page }) => {
    for (const pathName of ['/', '/docs/', '/pricing/']) {
      const resp = await page.goto(pathName);
      expect(resp?.ok()).toBeTruthy();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(bg).toBe('rgb(10, 10, 10)');
    }
  });

  test('dark theme default (SITE-006)', async ({ page }) => {
    const provider = fs.readFileSync(
      path.join(process.cwd(), 'src/components/ThemeProvider.astro'),
      'utf8',
    );
    expect(provider).toContain("dataset.theme = 'dark'");
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.goto('/docs/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
