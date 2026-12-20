import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-MONO-085: dedicated verification broker guide.
 */

const PAGE = path.join(process.cwd(), 'src/content/docs/docs/guides/broker.md');

test.describe('verification broker guide (MONO-085)', () => {
  test('source covers the verify path and refuses certification claims', () => {
    const md = fs.readFileSync(PAGE, 'utf8');
    expect(md).toContain('```mermaid');
    expect(md).toContain('rtmx-runner');
    expect(md.toLowerCase()).toContain('complete');
    expect(md.toLowerCase()).toContain('attestation');
    expect(md).toMatch(/Why it exists/i);
    expect(md).toMatch(/Advantages/i);
    expect(md).toMatch(/Limitations/i);
    expect(md).not.toMatch(/DO-330 Certified/i);
    expect(md).not.toMatch(/Part 11 certified/i);
  });

  test('page renders broker trust path', async ({ page }) => {
    const resp = await page.goto('/docs/guides/broker');
    expect(resp?.status()).toBe(200);
    const sidebar = page.locator('nav.sidebar, .sidebar-content, starlight-menu').first();
    await expect(sidebar.getByText('Verification Broker', { exact: true }).first()).toBeVisible();
    const main = page.locator('main');
    await expect(main).toContainText(/rtmx-runner/);
    await expect(main).toContainText(/attestation/i);
    await expect(main).toContainText(/COMPLETE/);
    await expect(main).toContainText(/Why it exists/i);
    await expect(main).toContainText(/Limitations/i);
    await expect(main).not.toContainText(/DO-330 Certified/i);
    await expect(main).not.toContainText(/Part 11 certified/i);
    const mermaid = page.locator('pre.mermaid, .mermaid, svg').first();
    await expect(mermaid).toBeVisible();
  });
});
