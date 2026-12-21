import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-MONO-081c: published docs and Sync UI state the multi-repo rollup
 * Team/Enterprise entitlement boundary. Local health/move/clone stay Community.
 */

const GUIDE = path.join(process.cwd(), 'src/content/docs/docs/guides/crossrepo.md');
const CLI = path.join(process.cwd(), 'src/content/docs/docs/guides/cli-reference.md');
const MIGRATE = path.join(process.cwd(), 'src/content/docs/docs/guides/migrate.md');
const ENTERPRISE = path.join(process.cwd(), 'src/content/docs/docs/guides/for-enterprise.md');
const SYNC = path.join(process.cwd(), 'src/pages/sync.astro');
const PRICING = path.join(process.cwd(), 'src/pages/pricing.astro');

function expectBoundary(body: string) {
  expect(body.toLowerCase()).toContain('team or enterprise');
  expect(body.toLowerCase()).toMatch(/rollup|multi-repo/);
  expect(body).toContain('Community');
  expect(body.toLowerCase()).toContain('health');
}

test.describe('cross-repo entitlement boundary (MONO-081c)', () => {
  test('source copy names Team or Enterprise rollups and Community local commands', () => {
    for (const file of [GUIDE, CLI, MIGRATE, ENTERPRISE, SYNC, PRICING]) {
      expectBoundary(fs.readFileSync(file, 'utf8'));
    }
    expect(fs.readFileSync(GUIDE, 'utf8')).toContain('rtmx health --rollup');
    expect(fs.readFileSync(CLI, 'utf8')).toContain('rtmx health --rollup');
  });

  test('cross-repo guide renders the entitlement boundary', async ({ page }) => {
    const resp = await page.goto('/docs/guides/crossrepo');
    expect(resp?.status()).toBe(200);
    const sidebar = page.locator('nav.sidebar, .sidebar-content, starlight-menu').first();
    await expect(sidebar.getByText('Cross-repo links', { exact: true }).first()).toBeVisible();
    const main = page.locator('main');
    await expect(main).toContainText(/Team or Enterprise/);
    await expect(main).toContainText(/rtmx health --rollup/);
    await expect(main).toContainText(/Community/);
    await expect(main).toContainText(/never_gates|never gates/i);
  });

  test('CLI reference, migrate, and enterprise docs render the boundary', async ({ page }) => {
    for (const route of [
      '/docs/guides/cli-reference',
      '/docs/guides/migrate',
      '/docs/guides/for-enterprise',
    ]) {
      const resp = await page.goto(route);
      expect(resp?.status()).toBe(200);
      const main = page.locator('main');
      await expect(main).toContainText(/Team or Enterprise/);
      await expect(main).toContainText(/rollup|multi-repo/i);
      await expect(main).toContainText(/Community/);
    }
  });

  test('Sync and pricing surfaces state the commercial rollup boundary', async ({ page }) => {
    await page.goto('/sync');
    const note = page.getByTestId('sync-crossrepo-boundary');
    await expect(note).toBeVisible();
    await expect(note).toContainText(/Team or Enterprise/);
    await expect(note).toContainText(/Community/);
    await expect(note).toContainText(/health --rollup|multi-repo/i);

    await page.goto('/pricing');
    await expect(page.locator('body')).toContainText(/Team or Enterprise/);
    await expect(page.locator('body')).toContainText(/rollup|multi-repo/i);
  });
});
