import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-SITE-181: Docs title rewrite aligns with the Sync thesis.
 */

test.describe('SITE-181 docs title rewrite', () => {
  test('SITE-181 AC1 docs titles are Sync-aligned', async ({ page }) => {
    await page.goto('/docs/');
    await expect(page).toHaveTitle(/Sync/);
    await expect(page).not.toHaveTitle(/Intent for AI/);
  });

  test('SITE-181 AC2 home title is Sync-aligned', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/RTMX Sync/);
    await expect(page).not.toHaveTitle(/Intent for AI/);
  });

  test('SITE-181 AC3 title rewrite uses word boundaries and omits Intent for AI', async ({ page }) => {
    const cfg = fs.readFileSync(path.join(process.cwd(), 'astro.config.mjs'), 'utf8');
    expect(cfg).not.toContain('Intent for AI');
    expect(cfg).toContain('\\\\bRTMX\\\\b');
    await page.goto('/docs/guides/for-developers');
    await expect(page).toHaveTitle(/Sync/);
    await page.goto('/pricing');
    await expect(page).toHaveTitle(/Sync/);
  });

  test('docs title rewrite (SITE-181)', async ({ page }) => {
    await page.goto('/docs/');
    await expect(page).toHaveTitle(/Sync/);
    await page.goto('/');
    await expect(page).toHaveTitle(/RTMX Sync/);
    await expect(page).not.toHaveTitle(/Intent for AI/);
  });
});



