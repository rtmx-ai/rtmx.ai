import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-SITE-012: CSS design tokens, shared terminal styles, and no !important
 * in custom.css. Splash, docs, and copy chrome must still win after the
 * cascade no longer uses !important.
 */

const CSS = path.join(process.cwd(), 'src/styles/custom.css');
const TERMINAL = path.join(process.cwd(), 'src/components/Terminal.astro');
const ANIMATED = path.join(process.cwd(), 'src/components/AnimatedTerminal.astro');

test.describe('SITE-012 CSS quality', () => {
  test('SITE-012 AC1 custom.css has tokens, shared terminal styles, and no !important', async ({
    page,
    context,
  }) => {
    const css = fs.readFileSync(CSS, 'utf8');
    expect(css).not.toContain('!important');
    expect(css).toContain('--rtmx-emerald:');
    expect(css).toContain('--rtmx-bg:');
    expect(css).toContain('--rtmx-text:');
    expect(css).toContain('--rtmx-white:');
    expect(css).toContain('--rtmx-status-complete:');
    expect(css).toContain('--rtmx-terminal-header-from:');
    expect(css).toContain('Shared Terminal Component Styles');
    expect(css).toContain('.terminal-header');
    expect(css).toContain('color: var(--rtmx-status-complete)');
    expect(css).toContain('var(--rtmx-terminal-close)');
    expect(fs.readFileSync(TERMINAL, 'utf8')).toContain('shared terminal styles are in custom.css');
    expect(fs.readFileSync(ANIMATED, 'utf8')).toContain('shared terminal styles are in custom.css');

    const leftoverColor = css
      .split('\n')
      .filter((line) => !line.trim().startsWith('--') && !line.trim().startsWith('*') && !line.trim().startsWith('/*'))
      .filter((line) => /#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(/.test(line))
      .filter((line) => !/var\([^)]*,\s*#[0-9a-fA-F]{3,8}/.test(line));
    expect(leftoverColor).toEqual([]);

    await page.goto('/checkout/');
    await expect(page.locator('.rtmx-splash')).toBeVisible();
    await expect(page.locator('.hero').first()).toBeHidden();
    await expect(page.locator('.license-header h1')).toBeVisible();
    const checkoutMainPad = await page.locator('main').evaluate((el) => getComputedStyle(el).padding);
    expect(checkoutMainPad).toBe('0px');

    await page.goto('/docs/guides/for-enterprise/');
    const aside = page.locator('.starlight-aside').first();
    await expect(aside).toBeVisible();
    const asideColor = await aside.evaluate((el) => getComputedStyle(el).color);
    expect(asideColor).toBe('rgb(249, 250, 251)');
    const asideLink = aside.locator('a').first();
    await expect(asideLink).toBeVisible();
    const linkColor = await asideLink.evaluate((el) => getComputedStyle(el).color);
    expect(linkColor).toBe('rgb(110, 231, 183)');

    await page.goto('/');
    await expect(page.locator('.terminal-header').first()).toBeVisible();
    const cta = page.locator('.hero-button.primary').first();
    await expect(cta).toBeVisible();
    const ctaColors = await cta.evaluate((el) => {
      const style = getComputedStyle(el);
      return { color: style.color, background: style.backgroundColor };
    });
    expect(ctaColors.color).toBe('rgb(10, 10, 10)');
    expect(ctaColors.background).toBe('rgb(16, 185, 129)');

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/docs/installation/');
    const copy = page.locator('.expressive-code .copy button, .expressive-code button.copy').first();
    await expect(copy).toBeVisible({ timeout: 15000 });
    await copy.click();
    const feedback = page.locator('.expressive-code .copy .feedback.show').first();
    await expect(feedback).toBeVisible();
    const feedbackColor = await feedback.evaluate((el) => getComputedStyle(el).color);
    expect(feedbackColor).toBe('rgb(110, 231, 183)');
  });
});
