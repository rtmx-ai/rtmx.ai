import { test, expect } from '@playwright/test';

/**
 * MONO-058o–w / SITE-173–181 — P2 voice polish.
 */

test.describe('Site voice P2 (SITE-173–181)', () => {
  test('home has one Sync lede (SITE-173)', async ({ page }) => {
    await page.goto('/');
    const lede = page.getByTestId('hero-lede');
    await expect(lede).toBeVisible();
    const text = (await lede.innerText()).replace(/\s+/g, ' ').trim();
    expect(text).toMatch(/RTMX Sync/i);
    expect(text).toMatch(/open-source rtmx CLI is how you enter/i);
    expect(text.split(/(?<=\.)\s+/).filter(Boolean)).toHaveLength(1);
    await expect(page.locator('.hero-header [data-testid="hero-lede"]')).toHaveCount(1);
    await expect(page.locator('.hero-ucp')).toHaveCount(0);
    await expect(page.locator('.hero-header')).not.toContainText(/product surface/i);
    await expect(page.locator('.hero-header')).not.toContainText(
      /converge on requirements, and ship/i,
    );
  });

  test('sync close CTA is plain language (SITE-174)', async ({ page }) => {
    await page.goto('/sync');
    const close = page.locator('.sync-close');
    await expect(close).toBeVisible();
    await expect(close).toContainText(/Start a trial or pick a plan/i);
    await expect(close).not.toContainText(/thesis does not wait/i);
    await expect(
      close.getByRole('link', { name: 'Start 14-day free trial' }),
    ).toHaveAttribute('href', '/checkout');
    await expect(close.getByRole('link', { name: 'See plans' })).toHaveAttribute(
      'href',
      '/pricing',
    );
  });

  test('login names RTMX Sync (SITE-175)', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveTitle(/Sign in to RTMX Sync/);
    const heading = page.getByTestId('login-heading');
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText('Sign in to RTMX Sync');
  });

  test('footer Contact sales goes to /contact (SITE-176)', async ({ page }) => {
    await page.goto('/pricing');
    const product = page.getByTestId('footer-contact-sales');
    await expect(product).toHaveAttribute('href', '/contact');
    await expect(product).toHaveText('Contact sales');
    await expect(page.locator('footer a[href^="mailto:sales@"]')).toHaveCount(0);

    await page.goto('/security');
    const security = page.locator('.security-footer a[href="/contact"]');
    await expect(security).toHaveText('Contact sales');
    await expect(page.locator('.security-footer')).not.toContainText('sales@');

    await page.goto('/enterprise');
    const enterprise = page.locator('.enterprise-footer a[href="/contact"]');
    await expect(enterprise).toHaveText('Contact sales');
    await expect(page.locator('.enterprise-footer')).not.toContainText('sales@');
    await expect(page.getByTestId('footer-contact-sales')).toHaveText('Contact sales');
  });

  test('security Sigstore claim is soft (SITE-177)', async ({ page }) => {
    await page.goto('/security');
    const pageRoot = page.getByTestId('security-page');
    await expect(pageRoot).toBeVisible();
    const body = await pageRoot.innerText();
    expect(body).not.toMatch(/All releases are signed with Sigstore/i);
    expect(body).toMatch(
      /Release artifacts are signed with Sigstore where the release pipeline enables it/i,
    );

    await page.goto('/');
    const home = await page.locator('body').innerText();
    expect(home).not.toMatch(/All releases are signed with Sigstore/i);
  });

  test('header and docs sidebar use Sync label (SITE-179)', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('nav-sync')).toHaveText('Sync');

    await page.goto('/docs/');
    await expect(page.getByTestId('nav-sync')).toHaveText('Sync');
    const sidebarSync = page.locator('nav.sidebar a[href="/sync"], nav.sidebar a[href="/sync/"]').first();
    await expect(sidebarSync).toBeVisible();
    await expect(sidebarSync).toHaveText('Sync');
    await expect(page.locator('nav.sidebar')).not.toContainText('RTMX Sync');
  });
});
