import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-MONO-078f: Jama/DOORS migration landing, compare, CTAs, no cert claims.
 */

const MIGRATE = path.join(process.cwd(), 'src/content/docs/docs/guides/migrate.md');
const COMPARE = path.join(process.cwd(), 'src/content/docs/docs/guides/compare.md');
const HERO = path.join(process.cwd(), 'src/components/Hero.astro');
const THESIS =
  'RTMX brings speed and transparency where Jama and DOORS created data lock-in';

test.describe('Jama/DOORS migration copy (MONO-078f)', () => {
  test('source uses the lock-in thesis and conversion path', () => {
    const migrate = fs.readFileSync(MIGRATE, 'utf8');
    const compare = fs.readFileSync(COMPARE, 'utf8');
    const hero = fs.readFileSync(HERO, 'utf8');
    for (const body of [migrate, compare, hero]) {
      expect(body).toContain(THESIS);
      expect(body).not.toMatch(/DO-330 Certified/i);
      expect(body).not.toMatch(/Part 11 certified/i);
    }
    expect(migrate).toContain('Community');
    expect(migrate).toContain('Team');
    expect(migrate).toContain('Enterprise');
    expect(migrate).toContain('trial → install → sign in');
    expect(migrate.toLowerCase()).toContain('change boards');
    expect(compare).toContain('Jama / DOORS');
  });

  test('migrate landing renders thesis and CTAs', async ({ page }) => {
    const resp = await page.goto('/docs/guides/migrate');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText(THESIS);
    await expect(main).toContainText(/Community/);
    await expect(main).toContainText(/Start 14-day free trial/);
    await expect(main).not.toContainText(/DO-330 Certified/i);
    await expect(main).not.toContainText(/Part 11 certified/i);
  });

  test('home strip and compare page carry the thesis', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('hero-migrate-strip')).toContainText(THESIS);
    const resp = await page.goto('/docs/guides/compare');
    expect(resp?.status()).toBe(200);
    await expect(page.locator('main')).toContainText(THESIS);
    await expect(page.locator('main')).toContainText(/Jama \/ DOORS/);
  });
});
