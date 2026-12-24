import { test, expect, type Page } from '@playwright/test';

/**
 * REQ-SITE-145: /billing/manage is a signed-in customer billing home.
 */

async function seedSignedInBilling(
  page: Page,
  invoices: Array<Record<string, unknown>> = [],
): Promise<{ summaryCalls: Array<{ method: string; auth: string | undefined; url: string }> }> {
  const summaryCalls: Array<{ method: string; auth: string | undefined; url: string }> = [];
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'u1',
        email: 'owner@example.com',
        display_name: 'Owner',
        tier: 'team',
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
      body: JSON.stringify({
        organizations: [
          { id: 'org-1', name: 'Acme', slug: 'acme', role: 'owner', visibility: 'private' },
        ],
      }),
    });
  });
  await page.route('**/billing/summary**', async (route) => {
    summaryCalls.push({
      method: route.request().method(),
      auth: route.request().headers()['authorization'],
      url: route.request().url(),
    });
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        schema_version: 'billing-summary-v1',
        org_id: 'org-1',
        org_slug: 'acme',
        entitlement_source: 'hosted_subscription',
        status: 'active',
        team_active: true,
        tier: 'team',
        offering: 'managed_sync',
        quantity: 3,
        stripe_status: 'active',
        subscription_id: 'sub_test',
        current_period_end: '2026-12-01T00:00:00+00:00',
        cancel_at_period_end: false,
        invoices,
      }),
    });
  });
  await page.addInitScript(() => {
    sessionStorage.setItem(
      'rtmx.session',
      JSON.stringify({
        token: 'test-session',
        email: 'owner@example.com',
        display_name: 'Owner',
      }),
    );
  });
  return { summaryCalls };
}

test.describe('customer billing manage home', () => {
  test('SITE-145 AC1 signed-in load calls billing summary with session credentials', async ({
    page,
  }) => {
    const { summaryCalls } = await seedSignedInBilling(page);
    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-plan-card')).toBeVisible();
    expect(summaryCalls.length).toBeGreaterThan(0);
    expect(summaryCalls[0].method).toBe('GET');
    expect(summaryCalls[0].auth).toBe('Bearer test-session');
    expect(summaryCalls[0].url).toContain('org_id=org-1');
  });

  test('SITE-145 AC2 plan and status stay visible without portal redirect', async ({
    page,
  }) => {
    await seedSignedInBilling(page);
    await page.goto('/billing/manage');
    await expect(page).toHaveURL(/\/billing\/manage/);
    await expect(page.getByTestId('billing-plan-card')).toBeVisible();
    await expect(page.getByTestId('billing-plan-card')).toContainText('active');
    await expect(page.getByTestId('billing-plan-card')).toContainText('team');
    await expect(page.getByTestId('billing-plan-card')).toContainText('3');
    await expect(page.getByTestId('open-stripe-portal')).toBeVisible();
  });

  test('SITE-145 AC3 billing history shows invoices or the empty state', async ({
    page,
  }) => {
    await seedSignedInBilling(page, [
      {
        id: 'in_1',
        created: '2026-10-01T00:00:00+00:00',
        amount_paid: 4900,
        currency: 'usd',
        status: 'paid',
        hosted_invoice_url: 'https://invoice.stripe.com/i/test',
      },
    ]);
    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-history')).toBeVisible();
    await expect(page.getByTestId('billing-history')).toContainText('paid');
    await expect(page.locator('#invoice-empty')).toBeHidden();
  });

  test('SITE-145 AC3 billing history empty state is present', async ({ page }) => {
    await seedSignedInBilling(page, []);
    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-history')).toBeVisible();
    await expect(page.locator('#invoice-empty')).toBeVisible();
    await expect(page.locator('#invoice-empty')).toContainText('No invoices yet.');
  });

  test('SITE-145 AC4 portal is secondary and API-key path stays collapsed', async ({
    page,
  }) => {
    await seedSignedInBilling(page);
    await page.goto('/billing/manage');
    const portal = page.getByTestId('open-stripe-portal');
    await expect(portal).toBeVisible();
    await expect(portal).toHaveClass(/secondary-button/);
    await expect(portal).not.toHaveClass(/submit-button/);
    await expect(page.locator('#api-key')).toBeHidden();
    await expect(page.locator('#org-ref')).toBeHidden();
    await page.getByTestId('billing-advanced').locator('summary').click();
    await expect(page.locator('#api-key')).toBeVisible();
  });

  test('SITE-145 AC5 Account Billing lands on billing manage', async ({ page }) => {
    await seedSignedInBilling(page);
    await page.route('**/connections', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ connections: [] }),
      });
    });
    await page.goto('/account');
    await expect(page.getByTestId('account-billing-link')).toHaveAttribute(
      'href',
      '/billing/manage',
    );
    await page.getByTestId('account-billing-link').click();
    await expect(page).toHaveURL(/\/billing\/manage/);
    await expect(page.getByTestId('billing-home')).toBeVisible();
    await expect(page.getByTestId('billing-plan-card')).toBeVisible();
  });

  test('SITE-145 AC6 Playwright covers the signed-in billing home', async ({ page }) => {
    await seedSignedInBilling(page, [
      {
        id: 'in_1',
        created: '2026-10-01T00:00:00+00:00',
        amount_paid: 4900,
        currency: 'usd',
        status: 'paid',
      },
    ]);
    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-home')).toBeVisible();
    await expect(page.getByTestId('billing-plan-card')).toContainText('team');
    await expect(page.getByTestId('billing-history')).toContainText('paid');
    await expect(page.getByTestId('open-stripe-portal')).toBeVisible();
    await expect(page.locator('#api-key')).toBeHidden();
  });

  test('customer billing manage home (SITE-145)', async ({ page }) => {
    const { summaryCalls } = await seedSignedInBilling(page, [
      {
        id: 'in_1',
        created: '2026-10-01T00:00:00+00:00',
        amount_paid: 4900,
        currency: 'usd',
        status: 'paid',
      },
    ]);
    await page.goto('/billing/manage');
    await expect(page).toHaveURL(/\/billing\/manage/);
    expect(summaryCalls[0].auth).toBe('Bearer test-session');
    await expect(page.getByTestId('billing-home')).toBeVisible();
    await expect(page.getByTestId('billing-plan-card')).toContainText('active');
    await expect(page.getByTestId('billing-history')).toContainText('paid');
    await expect(page.getByTestId('open-stripe-portal')).toHaveClass(/secondary-button/);
    await expect(page.locator('#api-key')).toBeHidden();
  });
});
