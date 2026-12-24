import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-025: named grids use not-content so Starlight sibling margins
 * do not distort the first grid item.
 */

test.describe('grid alignment (SITE-025)', () => {
  test('pricing first cards share a top edge', async ({ page }) => {
    await page.goto('/pricing');
    const grid = page.locator('.pricing-grid');
    await expect(grid).toHaveClass(/not-content/);
    const cards = grid.locator('.pricing-card');
    await expect(cards).toHaveCount(3);
    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    expect(first).toBeTruthy();
    expect(second).toBeTruthy();
    expect(Math.abs((first?.y ?? 0) - (second?.y ?? 0))).toBeLessThan(2);
    expect(Math.abs((first?.height ?? 0) - (second?.height ?? 0))).toBeLessThan(2);
  });

  test('roadmap first phase cards share a top edge', async ({ page }) => {
    await page.goto('/roadmap');
    const grid = page.locator('.phases-grid');
    await expect(grid).toHaveClass(/not-content/);
    const cards = grid.locator('.phase-card');
    expect(await cards.count()).toBeGreaterThan(1);
    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    expect(first).toBeTruthy();
    expect(second).toBeTruthy();
    expect(Math.abs((first?.y ?? 0) - (second?.y ?? 0))).toBeLessThan(2);
  });
});
