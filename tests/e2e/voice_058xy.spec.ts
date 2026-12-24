import { test, expect } from '@playwright/test';

/**
 * MONO-058x/y / SITE-182–183 — HIGH voice consistency.
 */

test.describe('Site voice HIGH (SITE-182–183)', () => {
  test('CLI reference documents Sync rooms and adapters (SITE-182)', async ({
    page,
  }) => {
    const resp = await page.goto('/docs/guides/cli-reference');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText(/Sync room/i);
    await expect(main).toContainText('rtmx sync github');
    await expect(main).toContainText('rtmx sync jira');
  });

  test('cancel recovery mentions 14-day trial (SITE-183)', async ({ page }) => {
    await page.goto('/billing/cancel');
    await expect(page.getByTestId('billing-cancel-copy')).toContainText(
      /14-day/i,
    );
    await expect(page.getByTestId('cancel-checkout-cta')).toHaveAttribute(
      'href',
      '/checkout',
    );
    await expect(page.getByTestId('cancel-checkout-cta')).toContainText(
      /14-day free trial/i,
    );
  });

  // Account/dashboard trial CTAs are behind auth redirects; covered by
  // system/tests/test_site_voice_consistency.py (TestMono058y) + cancel CTA above.
});

async function seedSignedInSession(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem(
      'rtmx.session',
      JSON.stringify({
        token: 'test-session',
        email: 'buyer@example.com',
        display_name: 'Buyer Example',
        login: 'buyer',
      }),
    );
  });
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'u1',
        email: 'buyer@example.com',
        display_name: 'Buyer Example',
        login: 'buyer',
      }),
    });
  });
  await page.route(/\/orgs$/, async (route) => {
    if (route.request().url().includes('/auth/github')) {
      await route.fallback();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ organizations: [] }),
    });
  });
  await page.route('**/connections', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ connections: [] }),
    });
  });
}

test('Account and dashboard Checkout CTAs mention the 14-day trial (SITE-183)', async ({
  page,
}) => {
  await seedSignedInSession(page);
  await page.goto('/account');
  await expect(page.locator('#account-display-name')).toHaveText('Buyer Example');
  await page.locator('.account-tab[data-tab="organizations"]').click();
  const accountCta = page.getByTestId('account-checkout-cta');
  await expect(accountCta).toBeVisible();
  await expect(accountCta).toHaveAttribute('href', '/checkout');
  await expect(accountCta).toHaveText(/Start 14-day free trial/i);
  await expect(page.locator('#org-empty')).toContainText(/14-day Team trial/i);

  await page.goto('/dashboard');
  const dashboardCta = page.getByTestId('dashboard-checkout-cta');
  await expect(dashboardCta).toBeVisible();
  await expect(dashboardCta).toHaveAttribute('href', '/checkout');
  await expect(dashboardCta).toHaveText(/Start 14-day free trial/i);
});

test('Cancel recovery offers the 14-day trial checkout path (SITE-183)', async ({
  page,
}) => {
  await page.goto('/billing/cancel');
  await expect(page.getByTestId('billing-cancel-copy')).toContainText(
    /14-day free trial/i,
  );
  const cta = page.getByTestId('cancel-checkout-cta');
  await expect(cta).toHaveAttribute('href', '/checkout');
  await expect(cta).toHaveText(/Start 14-day free trial/i);
});

test('CLI reference mentions hosted and self-managed Sync rooms (SITE-182)', async ({
  page,
}) => {
  const resp = await page.goto('/docs/guides/cli-reference');
  expect(resp?.status()).toBe(200);
  const main = page.locator('main');
  await expect(main).toContainText(/Sync room/i);
  await expect(main).toContainText(/hosted/i);
  await expect(main).toContainText(/self-managed/i);
});

test('CLI reference keeps tracker adapters without erasing Sync (SITE-182)', async ({
  page,
}) => {
  const resp = await page.goto('/docs/guides/cli-reference');
  expect(resp?.status()).toBe(200);
  const main = page.locator('main');
  await expect(main).toContainText('rtmx sync github');
  await expect(main).toContainText('rtmx sync jira');
  await expect(main).toContainText(/tracker adapters/i);
  await expect(main).toContainText(/Sync room/i);
  await expect(main).not.toContainText(/Synchronize with GitHub Issues or Jira/i);
});

test('CLI Reference describes Sync rooms and adapters (SITE-182)', async ({
  page,
}) => {
  const resp = await page.goto('/docs/guides/cli-reference');
  expect(resp?.status()).toBe(200);
  const main = page.locator('main');
  await expect(main).toContainText(/hosted/i);
  await expect(main).toContainText(/self-managed/i);
  await expect(main).toContainText(/Sync room/i);
  await expect(main).toContainText('rtmx sync github');
  await expect(main).toContainText('rtmx sync jira');
});

test('Empty states and cancel mention 14-day trial (SITE-183)', async ({
  page,
}) => {
  await seedSignedInSession(page);
  await page.goto('/account');
  await page.locator('.account-tab[data-tab="organizations"]').click();
  await expect(page.getByTestId('account-checkout-cta')).toHaveText(
    /Start 14-day free trial/i,
  );
  await page.goto('/dashboard');
  await expect(page.getByTestId('dashboard-checkout-cta')).toHaveText(
    /Start 14-day free trial/i,
  );
  await page.goto('/billing/cancel');
  await expect(page.getByTestId('billing-cancel-copy')).toContainText(
    /14-day free trial/i,
  );
  await expect(page.getByTestId('cancel-checkout-cta')).toHaveText(
    /Start 14-day free trial/i,
  );
});
