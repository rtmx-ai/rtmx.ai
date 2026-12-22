import { test, expect, type Locator } from '@playwright/test';

async function readComputedRgb(
  target: Locator,
  prop: 'color' | 'backgroundColor',
): Promise<{ r: number; g: number; b: number }> {
  return target.evaluate((el, cssProp) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('canvas 2d context unavailable');
    }
    ctx.fillStyle = getComputedStyle(el)[cssProp];
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return { r, g, b };
  }, prop);
}

async function expectCopiedGreen(copyRoot: Locator): Promise<void> {
  const feedback = copyRoot.locator('.feedback.show');
  await expect(feedback).toBeVisible();
  await expect(feedback).toContainText(/copied/i);
  const fg = await readComputedRgb(feedback, 'color');
  expect(fg.g).toBeGreaterThan(fg.r);
  expect(fg.g).toBeGreaterThan(fg.b);

  const button = copyRoot.locator('button');
  const bg = await readComputedRgb(button, 'backgroundColor');
  expect(bg.g).toBeGreaterThan(bg.r);
  expect(bg.g).toBeGreaterThan(bg.b);
}

/**
 * REQ-SITE-149 / REQ-MONO-041: fenced code copy control with checkmark feedback.
 */

test.describe('sitewide code copy (SITE-149)', () => {
  test('docs code fence exposes copy control and checkmark after click', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/docs/installation');

    const copyBtn = page.locator('button[data-code], .expressive-code button.copy, button[title*="Copy" i], .copy button').first();
    // Expressive Code default: button.copy inside .expressive-code
    const ecCopy = page.locator('.expressive-code .copy button, .expressive-code button.copy').first();
    const control = (await ecCopy.count()) > 0 ? ecCopy : copyBtn;
    await expect(control).toBeVisible({ timeout: 15000 });

    await control.click();

    const feedback = page.locator('.expressive-code .copy .feedback.show').first();
    await expect(feedback).toBeVisible();
    await expect(feedback).toContainText(/copied/i);

    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text.length).toBeGreaterThan(5);
    // Multi-line shell snippets should retain newlines when present on the page.
    const fenceText = await page.locator('.expressive-code pre').first().innerText();
    if (fenceText.includes('\n')) {
      expect(text).toContain('\n');
    }
  });

  test('code copy checkmark (SITE-149)', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    await page.goto('/docs/installation');
    const bashFence = page.locator('.expressive-code figure').filter({
      has: page.locator('pre[data-language="bash"]'),
    }).first();
    await expect(bashFence.locator('.copy button')).toBeVisible({ timeout: 15000 });

    await page.goto('/docs/guides/configuration');
    const yamlFence = page.locator('.expressive-code figure').filter({
      has: page.locator('pre[data-language="yaml"]'),
    }).first();
    await expect(yamlFence.locator('.copy button')).toBeVisible({ timeout: 15000 });

    const yamlText = await yamlFence.locator('pre').innerText();
    expect(yamlText).toContain('\n');
    await yamlFence.locator('.copy button').click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('\n');
    expect(copied.split('\n').length).toBeGreaterThan(1);
    expect(copied).toContain('rtmx:');
    expect(copied).toContain('database: docs/rtm_database.csv');

    await expectCopiedGreen(yamlFence.locator('.copy'));

    await page.goto('/docs/installation');
    const bashCopy = page.locator('.expressive-code figure').filter({
      has: page.locator('pre[data-language="bash"]'),
    }).first();
    const bashText = await bashCopy.locator('pre').innerText();
    expect(bashText).toContain('\n');
    await bashCopy.locator('.copy button').click();
    await expectCopiedGreen(bashCopy.locator('.copy'));
    const bashCopied = await page.evaluate(() => navigator.clipboard.readText());
    expect(bashCopied).toContain('\n');
    expect(bashCopied.split('\n').length).toBeGreaterThan(1);
  });
});
