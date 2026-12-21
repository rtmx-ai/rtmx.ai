import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-MONO-080d: published CLI docs show a non-Python verify --results example.
 */

const CLI = path.join(process.cwd(), 'src/content/docs/docs/guides/cli-reference.md');

test.describe('non-Python verify --results docs (MONO-080d)', () => {
  test('CLI reference source names JUnit, CTRF, and go test -json', () => {
    const md = fs.readFileSync(CLI, 'utf8');
    expect(md).toContain('rtmx verify --results');
    expect(md.toLowerCase()).toContain('junit');
    expect(md.toLowerCase()).toContain('ctrf');
    expect(md).toMatch(/go test -json|go-json/);
    expect(md.toLowerCase()).toContain('from-tests');
    expect(md).toMatch(/COMPLETE/);
    expect(md.toLowerCase()).toMatch(/broker|attestation/);
    expect(md).toContain('ingest-results');
    expect(md.toLowerCase()).toMatch(/same code path|does not fork/);
  });

  test('CLI reference page renders the non-Python closed-loop example', async ({ page }) => {
    const resp = await page.goto('/docs/guides/cli-reference');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText(/rtmx verify --results/);
    await expect(main).toContainText(/JUnit/i);
    await expect(main).toContainText(/go test -json|go-json/i);
    await expect(main).toContainText(/from-tests/i);
    await expect(main).toContainText(/COMPLETE/);
    await expect(main).toContainText(/ingest-results/);
  });
});
