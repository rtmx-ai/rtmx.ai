import { test, expect, type Page } from '@playwright/test';

/**
 * REQ-SITE-008: keyboard navigation and visible focus indicators.
 */

async function activeFocus(page: Page) {
  await page.waitForTimeout(250);
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el) return null;
    const style = getComputedStyle(el);
    return {
      tag: el.tagName,
      className: String(el.className || ''),
      id: el.id,
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth) || 0,
      boxShadow: style.boxShadow,
      matches: {
        skip: el.classList.contains('skip-link') || el.getAttribute('href') === '#_top',
      },
    };
  });
}

function hasVisibleRing(focus: {
  outlineStyle: string;
  outlineWidth: number;
  boxShadow: string;
} | null): boolean {
  if (!focus) return false;
  const outline = focus.outlineStyle !== 'none' && focus.outlineWidth >= 2;
  const shadowRing = Boolean(focus.boxShadow && focus.boxShadow !== 'none' && /0px 0px 0px [2-9]/.test(focus.boxShadow));
  return outline || shadowRing;
}

async function tabUntil(page: Page, predicate: () => Promise<boolean>, limit = 40): Promise<void> {
  for (let i = 0; i < limit; i += 1) {
    await page.keyboard.press('Tab');
    if (await predicate()) return;
  }
  throw new Error('keyboard tab did not reach the expected control');
}

test.describe('SITE-008 keyboard navigation', () => {
  test('SITE-008 AC1 focus rings visible on tab', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = await activeFocus(page);
    expect(skip?.matches.skip).toBe(true);
    expect(hasVisibleRing(skip)).toBe(true);

    await tabUntil(page, async () => {
      const testId = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
      return testId === 'hero-cta-sync';
    });
    expect(hasVisibleRing(await activeFocus(page))).toBe(true);

    await tabUntil(page, async () => {
      const cls = await page.evaluate(() => String(document.activeElement?.className || ''));
      return cls.includes('carousel-container');
    });
    expect(hasVisibleRing(await activeFocus(page))).toBe(true);

    await tabUntil(page, async () => {
      const cls = await page.evaluate(() => String(document.activeElement?.className || ''));
      return cls.includes('carousel-nav');
    });
    expect(hasVisibleRing(await activeFocus(page))).toBe(true);

    await tabUntil(page, async () => {
      const testId = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
      return testId === 'product-demo-video';
    });
    expect(hasVisibleRing(await activeFocus(page))).toBe(true);

    await tabUntil(page, async () => {
      return page.evaluate(() => {
        const el = document.activeElement as HTMLInputElement | null;
        return Boolean(el && el.closest('#newsletter-form') && el.type === 'email');
      });
    });
    expect(hasVisibleRing(await activeFocus(page))).toBe(true);

    await page.goto('/pricing');
    await tabUntil(page, async () => {
      const cls = await page.evaluate(() => String(document.activeElement?.className || ''));
      return cls.includes('email-input');
    });
    expect(hasVisibleRing(await activeFocus(page))).toBe(true);
  });

  test('SITE-008 AC1 carousel navigable via arrow keys', async ({ page }) => {
    await page.goto('/');
    const carousel = page.locator('.carousel-container');
    await carousel.focus();
    await expect(page.locator('.carousel-slide.active')).toHaveAttribute('data-index', '0');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.carousel-slide.active')).toHaveAttribute('data-index', '1');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('.carousel-slide.active')).toHaveAttribute('data-index', '0');
  });
});

test.describe('SITE-020 carousel accessibility', () => {
  test('SITE-020 AC1 arrow keys change carousel slides', async ({ page }) => {
    await page.goto('/');
    const carousel = page.locator('.carousel-container');
    await carousel.focus();
    await expect(page.locator('.carousel-slide.active')).toHaveAttribute('data-index', '0');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.carousel-slide.active')).toHaveAttribute('data-index', '1');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('.carousel-slide.active')).toHaveAttribute('data-index', '0');
  });

  test('SITE-020 AC2 aria-live announces carousel slide changes', async ({ page }) => {
    await page.goto('/');
    const live = page.locator('.carousel-live-region');
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(live).toContainText(/Slide 1 of 4: rtmx status/i);
    const carousel = page.locator('.carousel-container');
    await carousel.focus();
    await page.keyboard.press('ArrowRight');
    await expect(live).toContainText(/Slide 2 of 4: rtmx backlog/i);
    await page.keyboard.press('ArrowLeft');
    await expect(live).toContainText(/Slide 1 of 4: rtmx status/i);
  });

  test('SITE-020 AC3 dots expose tablist roles and aria-selected', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.carousel-dots')).toHaveAttribute('role', 'tablist');
    const dots = page.locator('.carousel-dots .dot');
    await expect(dots).toHaveCount(4);
    for (let i = 0; i < 4; i += 1) {
      await expect(dots.nth(i)).toHaveAttribute('role', 'tab');
    }
    await expect(page.locator('.carousel-slide').first()).toHaveAttribute('role', 'tabpanel');
    await expect(dots.nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(dots.nth(1)).toHaveAttribute('aria-selected', 'false');
    const carousel = page.locator('.carousel-container');
    await carousel.focus();
    await page.keyboard.press('ArrowRight');
    await expect(dots.nth(0)).toHaveAttribute('aria-selected', 'false');
    await expect(dots.nth(1)).toHaveAttribute('aria-selected', 'true');
  });

  test('carousel accessibility (SITE-020)', async ({ page }) => {
    await page.goto('/');
    const carousel = page.locator('.carousel-container');
    await carousel.focus();
    await expect(page.locator('.carousel-slide.active')).toHaveAttribute('data-index', '0');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.carousel-slide.active')).toHaveAttribute('data-index', '1');
    await expect(page.locator('.carousel-live-region')).toContainText(/Slide 2 of 4: rtmx backlog/i);
    await expect(page.locator('.carousel-dots')).toHaveAttribute('role', 'tablist');
    await expect(page.locator('.carousel-dots .dot').nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.carousel-slide.active')).toHaveAttribute('role', 'tabpanel');
  });
});
