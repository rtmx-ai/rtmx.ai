import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-SITE-180: Show HN post mentions Sync as the live multiplayer room.
 */

test.describe('SITE-180 Show HN Sync-aware note', () => {
  test('SITE-180 AC1 Show HN mentions Sync as live multiplayer room', async ({ page }) => {
    const resp = await page.goto('/docs/blog/show-hn-rtmx');
    expect(resp?.ok()).toBeTruthy();
    const main = page.locator('main');
    await expect(main).toContainText('optional hosted RTMX Sync');
    await expect(main).toContainText('live multiplayer room');
    await expect(main).toContainText('Join a Sync room');
  });

  test('Show HN Sync-aware note (SITE-180)', async ({ page }) => {
    const source = fs.readFileSync(
      path.join(process.cwd(), 'src/content/docs/docs/blog/show-hn-rtmx.md'),
      'utf8',
    );
    expect(source).toContain('RTMX Sync');
    expect(source.toLowerCase()).toContain('multiplayer');
    await page.goto('/docs/blog/show-hn-rtmx');
    const main = page.locator('main');
    await expect(main).toContainText('RTMX Sync');
    await expect(main).toContainText('live multiplayer room');
  });
});
