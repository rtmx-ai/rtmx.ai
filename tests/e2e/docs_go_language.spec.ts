import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-SITE-192 / REQ-MONO-086a: /docs/ Quick Start installs the Go binary.
 * REQ-SITE-194 / REQ-MONO-086c: CLI reference rtmx tui ships in the Go binary.
 * REQ-SITE-193 / REQ-MONO-086b: Architecture documents the Go implementation.
 */

const INDEX = path.join(process.cwd(), 'src/content/docs/docs/index.mdx');
const CLI = path.join(process.cwd(), 'src/content/docs/docs/guides/cli-reference.md');
const ARCH = path.join(process.cwd(), 'src/content/docs/docs/reference/architecture.md');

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

test.describe('tui ships in Go binary (SITE-194)', () => {
  test('CLI reference source documents rtmx tui in the Go binary', () => {
    const md = fs.readFileSync(CLI, 'utf8');
    expect(md).toContain('rtmx tui');
    expect(md).toContain('ships in the Go binary');
    expect(md).not.toContain('pip install rtmx[tui]');
    expect(md).not.toContain('Requires `rtmx[tui]` extra');
    expect(md).not.toContain('rtmx[tui]');
  });

  test('CLI reference page renders the Go TUI without a pip extra', async ({ page }) => {
    const resp = await page.goto('/docs/guides/cli-reference');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText('rtmx tui');
    await expect(main).toContainText('ships in the Go binary');
    await expect(main).not.toContainText('pip install rtmx[tui]');
    await expect(main).not.toContainText('Requires rtmx[tui] extra');
  });
});

test.describe('architecture documents Go (SITE-193)', () => {
  test('architecture source documents Go layout and types', () => {
    const md = fs.readFileSync(ARCH, 'utf8');
    expect(md).toContain('database.Database');
    expect(md).toContain('database.Requirement');
    expect(md).toContain('cmd/rtmx');
    expect(md).toContain('internal/');
    expect(md).toContain('pkg/rtmx');
    expect(md).toContain('RTM Core');
    expect(md).not.toContain('src/rtmx/');
    expect(md).not.toContain('from rtmx.cli.status');
    expect(md).not.toContain('cli/main.py');
    expect(md).not.toContain('```python');
    expect(md).not.toContain('RTMDatabase');
  });

  test('architecture page renders the Go implementation', async ({ page }) => {
    const resp = await page.goto('/docs/reference/architecture');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText('database.Database');
    await expect(main).toContainText('database.Requirement');
    await expect(main).toContainText('cmd/rtmx');
    await expect(main).toContainText('pkg/rtmx');
    await expect(main).not.toContainText('src/rtmx/');
    await expect(main).not.toContainText('from rtmx.cli.status');
    await expect(main).not.toContainText('RTMDatabase');
  });
});
