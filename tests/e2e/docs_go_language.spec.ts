import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-SITE-192 / REQ-MONO-086a: /docs/ Quick Start installs the Go binary.
 */

const INDEX = path.join(process.cwd(), 'src/content/docs/docs/index.mdx');

test.describe('docs index installs Go binary (SITE-192)', () => {
  test('docs index source names the Go release and Homebrew install', () => {
    const md = fs.readFileSync(INDEX, 'utf8');
    expect(md).toContain('v2.2.0');
    expect(md).not.toContain('v0.0.5');
    expect(md).toContain('brew install rtmx-ai/tap/rtmx');
    expect(md).not.toContain('pip install rtmx');
    expect(md).toContain('/docs/installation');
  });

  test('docs index page renders the Go badge and Quick Start', async ({ page }) => {
    const resp = await page.goto('/docs/');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText('v2.2.0');
    await expect(main).not.toContainText('v0.0.5');
    await expect(main).toContainText('brew install rtmx-ai/tap/rtmx');
    await expect(main).not.toContainText('pip install rtmx');
  });
});
