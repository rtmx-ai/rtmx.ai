import { test, expect } from '@playwright/test';

/**
 * MONO-058h–n / SITE-166–172 — P1 voice consistency.
 */

test.describe('Site voice P1 (SITE-166–172)', () => {
  test('pricing deploy glossary and Sync/CLI FAQ (SITE-166/168)', async ({
    page,
  }) => {
    await page.goto('/pricing');
    await expect(page.getByTestId('deploy-glossary')).toContainText(
      /managed Sync/i,
    );
    await expect(page.getByTestId('pricing-sync-cli-faq')).toContainText(
      /How does Sync relate to the CLI/i,
    );
  });

  test('checkout kicker is trial not Purchase (SITE-167)', async ({ page }) => {
    await page.goto('/checkout');
    const kick = page.getByTestId('checkout-kicker');
    await expect(kick).toBeVisible();
    await expect(kick).not.toHaveText(/Purchase/i);
    await expect(kick).toContainText(/trial|Sync/i);
  });

  test('about OSS carve-out (SITE-169)', async ({ page }) => {
    await page.goto('/about');
    const oss = page.getByTestId('about-oss');
    await expect(oss).toContainText(/Apache 2\.0/i);
    await expect(oss).toContainText(/CLI/i);
    await expect(oss).toContainText(/commercial/i);
  });

  test('roadmap Sync-aware (SITE-170)', async ({ page }) => {
    await page.goto('/roadmap');
    await expect(page.getByTestId('roadmap-sot-note')).toContainText(/Sync/i);
  });

  test('enterprise H1 names Sync (SITE-171)', async ({ page }) => {
    await page.goto('/enterprise');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      /RTMX Sync/i,
    );
  });

  test('home feature grid Sync-first (SITE-172)', async ({ page }) => {
    await page.goto('/');
    const grid = page.getByTestId('home-feature-grid');
    await expect(page.getByTestId('home-feature-lede')).toContainText(
      /product surface/i,
    );
    const sync = grid.getByTestId('hero-sync-card');
    await expect(sync).toBeVisible();
    const syncBox = await sync.boundingBox();
    const cli = grid.locator('a[href="/docs/guides/cli-reference"]');
    const cliBox = await cli.boundingBox();
    expect(syncBox && cliBox).toBeTruthy();
    if (syncBox && cliBox) {
      expect(syncBox.y).toBeLessThanOrEqual(cliBox.y);
    }
  });
});

test('Enterprise hero H1 and lede name RTMX Sync (SITE-171)', async ({ page }) => {
  await page.goto('/enterprise');
  const hero = page.locator('.enterprise-hero');
  await expect(hero.getByRole('heading', { level: 1 })).toContainText(/RTMX Sync/i);
  await expect(hero.locator('.hero-subtitle')).toContainText(/Sync/i);
  await expect(hero.locator('.hero-subtitle')).toContainText(
    /defense contractors and government agencies/i,
  );
});

test('Enterprise compliance body stays defense and government specific (SITE-171)', async ({
  page,
}) => {
  await page.goto('/enterprise');
  await expect(page.getByRole('heading', { name: 'FedRAMP Authorization Roadmap' })).toBeVisible();
  await expect(page.getByTestId('fedramp-honesty-note')).toContainText(/FedRAMP Moderate and DoD IL4\/IL5/);
  await expect(page.getByRole('heading', { name: 'CMMC 2.0 (roadmap)' })).toBeVisible();
  await expect(page.getByTestId('cmmc-roadmap')).toContainText(/defense contractors/i);
  await expect(page.locator('body')).not.toContainText(/Requirements Management/i);
});

test('Enterprise H1 names Sync (SITE-171)', async ({ page }) => {
  await page.goto('/enterprise');
  const hero = page.locator('.enterprise-hero');
  await expect(hero.getByRole('heading', { level: 1 })).toContainText(/RTMX Sync/i);
  await expect(hero.locator('.hero-subtitle')).toContainText(/Sync/i);
  await expect(page.getByRole('heading', { name: 'FedRAMP Authorization Roadmap' })).toBeVisible();
  await expect(page.getByTestId('cmmc-roadmap')).toContainText(/defense contractors/i);
});

test('About OSS claim is scoped to the rtmx CLI (SITE-169)', async ({ page }) => {
  await page.goto('/about');
  const oss = page.getByTestId('about-oss');
  await expect(oss).toContainText(/rtmx CLI/i);
  await expect(oss).toContainText(/Apache 2\.0/i);
  await expect(oss).toContainText(/open source/i);
});

test('About names managed RTMX Sync as a commercial service (SITE-169)', async ({ page }) => {
  await page.goto('/about');
  const oss = page.getByTestId('about-oss');
  await expect(oss).toContainText(/Managed/i);
  await expect(oss).toContainText(/RTMX Sync/i);
  await expect(oss).toContainText(/commercial/i);
});

test('About page OSS vs commercial Sync carve-out (SITE-169)', async ({ page }) => {
  await page.goto('/about');
  const oss = page.getByTestId('about-oss');
  await expect(oss).toContainText(/rtmx CLI/i);
  await expect(oss).toContainText(/Apache 2\.0/i);
  await expect(oss).toContainText(/Managed/i);
  await expect(oss).toContainText(/RTMX Sync/i);
  await expect(oss).toContainText(/commercial/i);
});

test('Checkout kicker uses Start Sync trial not Purchase (SITE-167)', async ({ page }) => {
  await page.goto('/checkout');
  const kick = page.getByTestId('checkout-kicker');
  await expect(kick).toBeVisible();
  await expect(kick).toHaveText(/Start Sync trial/i);
  await expect(kick).not.toHaveText(/Purchase/i);
});

test('Checkout paid path still names Stripe Checkout (SITE-167)', async ({ page }) => {
  await page.goto('/checkout');
  await expect(page.locator('.license-subtitle')).toContainText(/buy seats after trial/i);
  await expect(page.locator('#checkout-cta-label')).toContainText(/Stripe Checkout/i);
});

test('Align checkout kicker with trial funnel (SITE-167)', async ({ page }) => {
  await page.goto('/checkout');
  const kick = page.getByTestId('checkout-kicker');
  await expect(kick).toHaveText(/Start Sync trial/i);
  await expect(kick).not.toHaveText(/Purchase/i);
  await expect(page.locator('.license-subtitle')).toContainText(/14-day Team trial/i);
  await expect(page.locator('#checkout-cta-label')).toContainText(/Stripe Checkout/i);
});

test('Pricing FAQ asks how Sync relates to the CLI (SITE-168)', async ({ page }) => {
  await page.goto('/pricing');
  const faq = page.getByTestId('pricing-sync-cli-faq');
  await expect(faq).toBeVisible();
  await expect(faq.getByRole('heading', { level: 3 })).toHaveText(
    /How does Sync relate to the CLI\?/i,
  );
  await expect(faq).toContainText(/Sync/i);
  await expect(faq).toContainText(/CLI/i);
  await expect(page.locator('body')).not.toContainText(/How does it work with RTMX\?/i);
});

test('Pricing FAQ distinguishes free CLI from paid hosted Sync (SITE-168)', async ({
  page,
}) => {
  await page.goto('/pricing');
  const faq = page.getByTestId('pricing-sync-cli-faq');
  await expect(faq).toBeVisible();
  await expect(faq).toContainText(/free/i);
  await expect(faq).toContainText(/CLI/i);
  await expect(faq).toContainText(/paid/i);
  await expect(faq).toContainText(/Hosted Team Sync|hosted/i);
});

test('Home feature grid leads with the Sync card (SITE-172)', async ({ page }) => {
  await page.goto('/');
  const grid = page.getByTestId('home-feature-grid');
  const cards = grid.locator('a.feature-card');
  await expect(cards.first()).toHaveAttribute('data-testid', 'hero-sync-card');
  const syncBox = await page.getByTestId('hero-sync-card').boundingBox();
  const cliBox = await grid.locator('a[href="/docs/guides/cli-reference"]').boundingBox();
  expect(syncBox && cliBox).toBeTruthy();
  if (syncBox && cliBox) {
    expect(syncBox.y).toBeLessThanOrEqual(cliBox.y);
  }
});

test('Home lede says Sync is the product surface (SITE-172)', async ({ page }) => {
  await page.goto('/');
  const lede = page.getByTestId('home-feature-lede');
  await expect(lede).toBeVisible();
  await expect(lede).toContainText(/RTMX Sync/i);
  await expect(lede).toContainText(/product surface/i);
  await expect(page.getByTestId('hero-sync-card')).toContainText(/RTMX Sync/i);
});

test('Roadmap subtitle scopes the CLI board and mentions Sync (SITE-170)', async ({
  page,
}) => {
  await page.goto('/roadmap');
  const note = page.getByTestId('roadmap-sot-note');
  await expect(note).toBeVisible();
  await expect(note).toContainText(/CLI/i);
  await expect(note).toContainText(/Sync/i);
  await expect(note).toContainText(/archive/i);
});

test('Roadmap voice stays Sync-first and scopes the CLI board (SITE-170)', async ({
  page,
}) => {
  await page.goto('/roadmap');
  const note = page.getByTestId('roadmap-sot-note');
  await expect(note).toContainText(/Open-source CLI phase board/i);
  await expect(note).toContainText(/managed Sync/i);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Roadmap/i);
});

test('Make roadmap Sync/product-aware (SITE-170)', async ({ page }) => {
  await page.goto('/roadmap');
  const note = page.getByTestId('roadmap-sot-note');
  await expect(note).toContainText(/CLI/i);
  await expect(note).toContainText(/Sync/i);
  await expect(note).toContainText(/managed Sync/i);
});

test('Keep Sync primary after home hero (SITE-172)', async ({ page }) => {
  await page.goto('/');
  const lede = page.getByTestId('home-feature-lede');
  await expect(lede).toContainText(/product surface/i);
  const grid = page.getByTestId('home-feature-grid');
  await expect(grid.locator('a.feature-card').first()).toHaveAttribute(
    'data-testid',
    'hero-sync-card',
  );
  const syncBox = await page.getByTestId('hero-sync-card').boundingBox();
  const cliBox = await grid.locator('a[href="/docs/guides/cli-reference"]').boundingBox();
  expect(syncBox && cliBox).toBeTruthy();
  if (syncBox && cliBox) {
    expect(syncBox.y).toBeLessThanOrEqual(cliBox.y);
  }
});

async function seedBillingSession(page: import('@playwright/test').Page) {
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
        invoices: [],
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
}

test('Pricing glossary triad is mirrored on checkout and billing (SITE-166)', async ({
  page,
}) => {
  await page.goto('/pricing');
  const pricingGlossary = page.getByTestId('deploy-glossary');
  await expect(pricingGlossary).toContainText(/managed Sync/i);
  await expect(pricingGlossary).toContainText(/self-managed/i);
  await expect(pricingGlossary).toContainText(/air-gapped/i);
  await expect(pricingGlossary).toContainText(/On-Prem and self-hosted are synonyms/i);

  await page.goto('/checkout');
  const checkoutGlossary = page.getByTestId('deploy-glossary');
  await expect(checkoutGlossary).toContainText(/managed Sync/i);
  await expect(checkoutGlossary).toContainText(/self-managed/i);
  await expect(checkoutGlossary).toContainText(/air-gapped/i);

  await page.goto('/billing/manage');
  const billingGlossary = page.getByTestId('deploy-glossary');
  await expect(billingGlossary).toContainText(/managed Sync/i);
  await expect(billingGlossary).toContainText(/self-managed/i);
  await expect(billingGlossary).toContainText(/air-gapped/i);
});

test('Billing manage CTA says Self-managed license (SITE-166)', async ({
  page,
}) => {
  await seedBillingSession(page);
  await page.goto('/billing/manage');
  const cta = page.getByTestId('self-host-cta');
  await expect(cta).toBeVisible();
  await expect(cta).toHaveText(/Self-managed license/i);
  await expect(page.locator('body')).not.toContainText(/Deploy locally \/ self-hosted/i);
});

test('Enterprise and docs tables use managed, self-managed, and air-gapped (SITE-166)', async ({
  page,
}) => {
  await page.goto('/enterprise');
  const enterprise = page.locator('main');
  await expect(enterprise).toContainText('Managed Sync');
  await expect(enterprise).toContainText('Self-managed');
  await expect(enterprise).toContainText('Air-gapped');

  await page.goto('/docs/guides/for-enterprise');
  const docs = page.locator('main');
  await expect(docs).toContainText('Managed Sync');
  await expect(docs).toContainText('Self-managed');
  await expect(docs).toContainText('Air-gapped');
});

test('Standardize deploy-mode vocabulary (SITE-166)', async ({ page }) => {
  await page.goto('/pricing');
  const glossary = page.getByTestId('deploy-glossary');
  await expect(glossary).toContainText(/managed Sync/i);
  await expect(glossary).toContainText(/self-managed/i);
  await expect(glossary).toContainText(/air-gapped/i);

  await page.goto('/checkout');
  await expect(page.getByTestId('deploy-glossary')).toContainText(/self-managed/i);
  await expect(page.getByRole('tab', { name: 'Self-managed' })).toBeVisible();

  await page.goto('/enterprise');
  await expect(page.locator('main')).toContainText('Managed Sync');
  await expect(page.locator('main')).toContainText('Self-managed');
  await expect(page.locator('main')).toContainText('Air-gapped');
});

test('Clarify Pricing FAQ Sync vs CLI (SITE-168)', async ({ page }) => {
  await page.goto('/pricing');
  const faq = page.getByTestId('pricing-sync-cli-faq');
  await expect(faq).toBeVisible();
  await expect(faq.getByRole('heading', { level: 3 })).toHaveText(
    /How does Sync relate to the CLI\?/i,
  );
  await expect(faq).toContainText(/free/i);
  await expect(faq).toContainText(/CLI/i);
  await expect(faq).toContainText(/paid/i);
  await expect(faq).toContainText(/Hosted Team Sync/i);
  await expect(page.locator('body')).not.toContainText(/How does it work with RTMX\?/i);
});
