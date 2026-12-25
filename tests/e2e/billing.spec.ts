import { test, expect, type Page } from '@playwright/test';

/**
 * REQ-SITE-145: /billing/manage is a signed-in customer billing home.
 */

async function seedSignedInBilling(
  page: Page,
  invoices: Array<Record<string, unknown>> = [],
  summaryPatch: Record<string, unknown> = {},
): Promise<{ summaryCalls: Array<{ method: string; auth: string | undefined; url: string }> }> {
  const summaryCalls: Array<{ method: string; auth: string | undefined; url: string }> = [];
  const teamActive = summaryPatch.team_active !== false;
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'u1',
        email: 'owner@example.com',
        display_name: 'Owner',
        tier: teamActive ? 'team' : 'community',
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
          {
            id: 'org-1',
            name: teamActive ? 'Acme' : 'OSS',
            slug: teamActive ? 'acme' : 'oss',
            role: 'owner',
            visibility: teamActive ? 'private' : 'public',
          },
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
        org_slug: teamActive ? 'acme' : 'oss',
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
        ...summaryPatch,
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

/**
 * REQ-SITE-146: muted Upgrade to Team and self-managed CTAs on billing manage.
 */
test.describe('muted billing CTAs', () => {
  test('SITE-146 AC1 Upgrade CTA is visible for free public_org and non-Team viewers', async ({
    page,
  }) => {
    await seedSignedInBilling(page, [], {
      entitlement_source: 'public_org',
      status: 'public_org',
      team_active: false,
      tier: null,
      quantity: null,
      offering: null,
      stripe_status: null,
      subscription_id: null,
      current_period_end: null,
    });
    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-plan-card')).toBeVisible();
    await expect(page.getByTestId('upgrade-team-cta')).toBeVisible();
    await expect(page.getByTestId('upgrade-team-cta')).toHaveText('Upgrade to Team');
    await expect(page.getByTestId('upgrade-team-cta')).toHaveAttribute(
      'href',
      '/checkout?tab=team&org=oss',
    );
  });

  test('SITE-146 AC1 Upgrade CTA is visible for a non-Team viewer', async ({
    page,
  }) => {
    await seedSignedInBilling(page, [], {
      entitlement_source: 'none',
      status: 'none',
      team_active: false,
      tier: null,
      quantity: null,
      offering: null,
      stripe_status: null,
      subscription_id: null,
      current_period_end: null,
    });
    await page.goto('/billing/manage');
    await expect(page.getByTestId('upgrade-team-cta')).toBeVisible();
    await expect(page.getByTestId('upgrade-team-cta')).toHaveAttribute('href', /tab=team/);
  });

  test('SITE-146 AC2 Upgrade CTA is hidden when the selected org is Team-active', async ({
    page,
  }) => {
    await seedSignedInBilling(page);
    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-plan-card')).toContainText('team');
    await expect(page.getByTestId('upgrade-team-cta')).toBeHidden();
  });

  test('SITE-146 AC3 self-host CTA stays visible and muted on Team and free paths', async ({
    page,
  }) => {
    await seedSignedInBilling(page);
    await page.goto('/billing/manage');
    const teamSelfHost = page.getByTestId('self-host-cta');
    await expect(teamSelfHost).toBeVisible();
    await expect(teamSelfHost).toHaveClass(/muted-cta/);
    await expect(teamSelfHost).toHaveText('Self-managed license');
    await expect(teamSelfHost).toHaveAttribute('href', '/checkout?tab=self-hosted');

    await seedSignedInBilling(page, [], {
      entitlement_source: 'public_org',
      status: 'public_org',
      team_active: false,
      tier: null,
      quantity: null,
    });
    await page.goto('/billing/manage');
    const freeSelfHost = page.getByTestId('self-host-cta');
    await expect(freeSelfHost).toBeVisible();
    await expect(freeSelfHost).toHaveClass(/muted-cta/);
    await expect(freeSelfHost).toHaveAttribute('href', '/checkout?tab=self-hosted');
  });

  test('SITE-146 AC4 neither CTA uses primary-button styling above the plan card', async ({
    page,
  }) => {
    await seedSignedInBilling(page, [], {
      entitlement_source: 'public_org',
      status: 'public_org',
      team_active: false,
      tier: null,
      quantity: null,
    });
    await page.goto('/billing/manage');
    const plan = page.getByTestId('billing-plan-card');
    const muted = page.getByTestId('billing-muted-ctas');
    const upgrade = page.getByTestId('upgrade-team-cta');
    const selfHost = page.getByTestId('self-host-cta');
    await expect(plan).toBeVisible();
    await expect(upgrade).toBeVisible();
    await expect(selfHost).toBeVisible();
    await expect(upgrade).toHaveClass(/muted-cta/);
    await expect(selfHost).toHaveClass(/muted-cta/);
    await expect(upgrade).not.toHaveClass(/submit-button/);
    await expect(selfHost).not.toHaveClass(/submit-button/);
    await expect(upgrade).not.toHaveClass(/submit-button-link/);
    await expect(selfHost).not.toHaveClass(/submit-button-link/);
    const order = await page.evaluate(() => {
      const planCard = document.querySelector('[data-testid="billing-plan-card"]');
      const mutedCtas = document.querySelector('[data-testid="billing-muted-ctas"]');
      if (!planCard || !mutedCtas) return 'missing';
      return planCard.compareDocumentPosition(mutedCtas) & Node.DOCUMENT_POSITION_FOLLOWING
        ? 'plan-then-ctas'
        : 'ctas-before-plan';
    });
    expect(order).toBe('plan-then-ctas');
    await expect(muted).toBeVisible();
  });

  test('muted billing CTAs (SITE-146)', async ({ page }) => {
    await seedSignedInBilling(page, [], {
      entitlement_source: 'public_org',
      status: 'public_org',
      team_active: false,
      tier: null,
      quantity: null,
    });
    await page.goto('/billing/manage');
    await expect(page.getByTestId('upgrade-team-cta')).toBeVisible();
    await expect(page.getByTestId('self-host-cta')).toBeVisible();
    await expect(page.getByTestId('self-host-cta')).toHaveClass(/muted-cta/);
    await expect(page.getByTestId('upgrade-team-cta')).toHaveClass(/muted-cta/);

    await seedSignedInBilling(page);
    await page.goto('/billing/manage');
    await expect(page.getByTestId('upgrade-team-cta')).toBeHidden();
    await expect(page.getByTestId('self-host-cta')).toBeVisible();
    await expect(page.getByTestId('billing-plan-card')).toBeVisible();
  });
});
