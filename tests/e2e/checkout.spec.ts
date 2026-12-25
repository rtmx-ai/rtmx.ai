import { test, expect, type Page } from '@playwright/test';

/**
 * REQ-SITE-106 / REQ-SITE-107: hosted Team Checkout chrome on rtmx.ai.
 *
 * Pricing must name license vs hosted. Success must not entitle anyone.
 */

test.describe('pricing hosted vs self-managed CTAs', () => {
  test('hosted Team CTA', async ({ page }) => {
    await page.goto('/pricing');
    const teamCard = page.locator('.pricing-card', { hasText: 'Team' }).first();
    const hosted = teamCard.getByRole('link', { name: /14-day free trial/i });
    await expect(hosted).toHaveAttribute('href', '/checkout');
    await expect(hosted).not.toHaveAttribute('href', /license/);
    await expect(hosted).not.toHaveAttribute('href', /waitlist/);
  });

  test('self-managed license CTA', async ({ page }) => {
    await page.goto('/pricing');
    const teamCard = page.locator('.pricing-card', { hasText: 'Team' }).first();
    const license = teamCard.getByRole('link', { name: 'Self-managed license' });
    await expect(license).toHaveAttribute('href', '/checkout?tab=self-hosted');
    await license.click();
    await expect(page).toHaveURL(/\/checkout\?tab=self-hosted/);
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();

    await page.goto('/license');
    await expect(page).toHaveURL(/\/checkout\?tab=self-hosted/);
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
  });

  test('anonymous hosted Checkout redirects to sign-in', async ({ page }) => {
    await page.route('**/auth/providers**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ providers: ['github'] }),
      });
    });
    await page.route('**/auth/login/github**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          authorization_url: 'https://github.com/login/oauth/authorize?client_id=test&state=x',
          state: 'x',
          provider: 'github',
          next: '/checkout',
        }),
      });
    });
    await page.goto('/pricing');
    const teamCard = page.locator('.pricing-card', { hasText: 'Team' }).first();
    await teamCard.getByRole('link', { name: /14-day free trial/i }).click();
    await expect(page).toHaveURL(/\/checkout/);
    await expect(page.getByTestId('checkout-hub')).toBeVisible();
    await expect(page.getByTestId('checkout-tabs')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toBeEnabled();
    await page.getByTestId('checkout-cta').click();
    await page.waitForURL(/\/login\?next=/);
    const next = new URL(page.url()).searchParams.get('next');
    expect(next).toMatch(/\/checkout/);
  });

  test('Team hosted starts Checkout, self-managed reaches Self-hosted tab', async ({ page }) => {
    await page.goto('/pricing');

    const teamCard = page.locator('.pricing-card', { hasText: 'Team' }).first();
    await expect(teamCard.getByRole('link', { name: /14-day free trial/i })).toHaveAttribute(
      'href',
      '/checkout',
    );
    await expect(teamCard.getByRole('link', { name: 'Self-managed license' })).toHaveAttribute(
      'href',
      '/checkout?tab=self-hosted',
    );

    const enterprise = page.locator('.pricing-card', { hasText: 'Enterprise' }).first();
    await expect(enterprise.locator('.cta-button')).toHaveAttribute(
      'href',
      '/contact?intent=enterprise',
    );
    await expect(enterprise.locator('.cta-button')).not.toHaveAttribute('href', /checkout/);
    await expect(enterprise.locator('.cta-button')).not.toHaveAttribute('href', /mailto:/);

    const airGapped = page.locator('.pricing-card', { hasText: 'Air-gapped' }).first();
    await expect(airGapped.locator('.cta-button')).toHaveAttribute(
      'href',
      '/contact?intent=on-prem',
    );
    await expect(airGapped.locator('.cta-button')).not.toHaveAttribute('href', /mailto:/);
    await expect(airGapped.locator('.cta-button')).not.toHaveAttribute('href', /checkout/);
  });

  test('Enterprise and On-Prem stay on the contact form', async ({ page }) => {
    await page.goto('/pricing');
    const enterprise = page.locator('.pricing-card', { hasText: 'Enterprise' }).first();
    await expect(enterprise.locator('.cta-button')).toHaveAttribute(
      'href',
      '/contact?intent=enterprise',
    );
    await expect(enterprise.getByRole('link', { name: /Talk to sales/i })).not.toHaveAttribute(
      'href',
      /mailto:/,
    );
    const airGapped = page.locator('.pricing-card', { hasText: 'Air-gapped' }).first();
    await airGapped.getByRole('link', { name: /Talk to sales/i }).click();
    await expect(page).toHaveURL(/\/contact\?intent=on-prem/);
    await expect(page.locator('form')).toBeVisible();
  });
});

test.describe('hosted checkout page', () => {
  test.beforeEach(async ({ page }) => {
    // Default: OAuth unconfigured so private-beta key-paste e2e still works.
    await page.route('**/auth/providers**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ providers: [] }),
      });
    });
    await page.route('**/auth/login/**', async (route) => {
      await route.fulfill({ status: 503, body: 'OAuth provider not configured' });
    });
    // SITE-134: chrome validates session; keep fixture tokens alive.
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer Example',
          tier: 'free',
        }),
      });
    });
  });

  test('pins the managed sync host and explains the admin key path', async ({ page }) => {
    await page.goto('/checkout');

    const server = page.locator('#server-url');
    await expect(server).toHaveAttribute('type', 'hidden');
    await expect(server).not.toHaveValue('');
    await expect(page.getByRole('link', { name: /sales-assisted/i })).toHaveAttribute(
      'href',
      '/contact',
    );
    await expect(page.getByText('RTMX Sync server')).toHaveCount(0);
  });

  async function stubSignedInOrgCreate(
    page: Page,
    onPost?: (visibility: string | undefined) => void,
  ) {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
      );
    });
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON() as {
          name?: string;
          visibility?: string;
        };
        onPost?.(body.visibility);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 'n1',
            name: body.name || 'New Org',
            slug: 'new-org',
            visibility: body.visibility || 'private',
          }),
        });
        return;
      }
      await route.continue();
    });
    await page.route('**/auth/login/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ authorization_url: 'https://example.com/oauth', state: 'x' }),
      });
    });
  }

  test('SITE-127 AC1 visibility control defaults to Private', async ({ page }) => {
    await stubSignedInOrgCreate(page);
    await page.goto('/checkout');
    await expect(page.getByTestId('org-create-wrap')).toBeVisible();
    await expect(page.getByTestId('org-visibility')).toBeVisible();
    await expect(page.getByTestId('org-visibility-private')).toBeChecked();
    await expect(page.getByTestId('org-visibility-public')).not.toBeChecked();
  });

  test('SITE-127 AC2 visibility copy distinguishes public free vs private paid', async ({
    page,
  }) => {
    await stubSignedInOrgCreate(page);
    await page.goto('/checkout');
    const visibility = page.getByTestId('org-visibility');
    await expect(visibility).toContainText(/Public/i);
    await expect(visibility).toContainText(/free for open-source collaboration/i);
    await expect(visibility).toContainText(/Private/i);
    await expect(visibility).toContainText(/Team trial/i);
    await expect(visibility).toContainText(/subscription/i);
  });

  test('SITE-127 AC3 create payload sends visibility to sync', async ({ page }) => {
    let postedVisibility: string | undefined;
    await stubSignedInOrgCreate(page, (visibility) => {
      postedVisibility = visibility;
    });
    await page.goto('/checkout');
    await page.getByTestId('org-create-name').fill('Acme Lab');
    await page.getByTestId('org-create').click();
    await expect.poll(() => postedVisibility).toBe('private');
    await expect(page.locator('#checkout-message')).toContainText(
      /Created organization Acme Lab/i,
    );
    await expect(page.getByTestId('org-create-name')).toHaveValue('');
    await expect(page.getByTestId('org-create')).toBeEnabled();

    await page.getByTestId('org-visibility-public').check();
    await page.getByTestId('org-create-name').fill('OSS Lab');
    await page.getByTestId('org-create').click();
    await expect.poll(() => postedVisibility).toBe('public');
  });

  test('visibility on create (SITE-127)', async ({ page }) => {
    await stubSignedInOrgCreate(page);
    await page.goto('/checkout');
    await expect(page.getByTestId('org-visibility')).toBeVisible();
    await expect(page.getByTestId('org-visibility-private')).toBeChecked();
    await expect(page.getByTestId('org-visibility-public')).toBeVisible();
  });

  test('SITE-127: org create defaults to Private and posts visibility', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
      );
    });

    let postedVisibility: string | undefined;
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON() as { name?: string; visibility?: string };
        postedVisibility = body.visibility;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 'n1',
            name: body.name || 'New Org',
            slug: 'new-org',
            visibility: body.visibility || 'private',
          }),
        });
        return;
      }
      await route.continue();
    });
    await page.route('**/auth/login/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ authorization_url: 'https://example.com/oauth', state: 'x' }),
      });
    });

    await page.goto('/checkout');
    await expect(page.getByTestId('org-create-wrap')).toBeVisible();
    await expect(page.getByTestId('org-visibility')).toBeVisible();
    await expect(page.getByTestId('org-visibility-private')).toBeChecked();
    await expect(page.getByTestId('org-visibility')).toContainText(/open-source/i);
    await expect(page.getByTestId('org-visibility')).toContainText(/Team trial/i);
    await expect(page.getByTestId('org-visibility')).toContainText(/subscription/i);

    await page.getByTestId('org-create-name').fill('Acme Lab');
    await page.getByTestId('org-create').click();
    await expect.poll(() => postedVisibility).toBe('private');
    // Create stays in flight after POST /orgs; the name field is cleared only
    // after the follow-up GET. Filling before that settle races the reset.
    await expect(page.locator('#checkout-message')).toContainText(/Created organization Acme Lab/i);
    await expect(page.getByTestId('org-create-name')).toHaveValue('');
    await expect(page.getByTestId('org-create')).toBeEnabled();

    await page.getByTestId('org-visibility-public').check();
    await page.getByTestId('org-create-name').fill('OSS Lab');
    await page.getByTestId('org-create').click();
    await expect.poll(() => postedVisibility).toBe('public');
  });

  test('SITE-124: zero orgs shows create-only; memberships show select+create option', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
      );
    });

    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      await route.continue();
    });
    await page.route('**/auth/login/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ authorization_url: 'https://example.com/oauth', state: 'x' }),
      });
    });

    await page.goto('/checkout');
    await expect(page.getByTestId('org-session-panel')).toBeVisible();
    await expect(page.getByTestId('org-select-wrap')).toBeHidden();
    await expect(page.getByTestId('org-create-wrap')).toBeVisible();
    await expect(page.getByTestId('org-help-empty')).toBeVisible();
    await expect(page.getByTestId('org-create')).toHaveText(/Create organization/i);

    // Remount with memberships
    await page.unroute('**/orgs');
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            organizations: [{ id: 'o1', name: 'Acme', slug: 'acme' }],
          }),
        });
        return;
      }
      await route.continue();
    });
    await page.reload();
    await expect(page.getByTestId('org-select-wrap')).toBeVisible();
    await expect(page.getByTestId('org-create-wrap')).toBeHidden();
    const select = page.getByTestId('org-select');
    await expect(select.locator('option[value="__create__"]')).toHaveCount(1);
    await select.selectOption('__create__');
    await expect(page.getByTestId('org-create-wrap')).toBeVisible();
  });

  test('SITE-129: Individual copy is account-first without seat chrome', async ({ page }) => {
    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('individual-lede')).toContainText(/RTMX account/i);
    await expect(page.getByTestId('individual-lede')).toContainText(/public/i);
    await expect(page.getByTestId('individual-account-note')).toContainText(/not a seat/i);
    await expect(page.getByTestId('checkout-panel-individual')).not.toContainText(/Seats locked/i);
    await expect(page.getByTestId('checkout-panel-individual')).not.toContainText(/quantity 1/i);
    await expect(page.getByTestId('checkout-cta')).toContainText(/RTMX account/i);
    await expect(page.getByTestId('checkout-cta')).not.toContainText(/1 seat/i);
  });

  test('SITE-130: Individual does not mint a personal org or Team×1 Checkout', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
      );
    });

    let orgPosts = 0;
    let checkoutCalled = false;
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'POST') {
        orgPosts += 1;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 'x', name: 'Should Not Create', slug: 'x' }),
        });
        return;
      }
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      await route.continue();
    });
    await page.route('**/billing/checkout', async (route) => {
      checkoutCalled = true;
      await route.abort();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('checkout-hosted-shared')).toBeHidden();
    await expect(page.getByTestId('personal-org-status')).toContainText(/buyer@example.com|Signed in/i);
    expect(orgPosts).toBe(0);

    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(/public organization/i);
    expect(checkoutCalled).toBe(false);
    expect(orgPosts).toBe(0);
  });

  test('SITE-131: Individual affiliates with public org and rejects private', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
      );
    });

    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            organizations: [
              { id: 'p1', name: 'OSS Lab', slug: 'oss-lab', visibility: 'public' },
              { id: 'v1', name: 'Secret Co', slug: 'secret-co', visibility: 'private' },
            ],
          }),
        });
        return;
      }
      await route.continue();
    });
    let checkoutCalled = false;
    await page.route('**/billing/checkout', async (route) => {
      checkoutCalled = true;
      await route.abort();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('individual-public-panel')).toBeVisible();
    const select = page.getByTestId('individual-public-org');
    await expect(select.locator('option[value="oss-lab"]')).toHaveCount(1);
    await expect(select.locator('option[value="secret-co"]')).toHaveCount(0);

    await select.selectOption('oss-lab');
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(/public org oss-lab/i);
    expect(checkoutCalled).toBe(false);

    // Inject a private target not in the public-only list; unknown → treated private.
    await page.evaluate(() => {
      const el = document.getElementById('individual-public-org') as HTMLSelectElement;
      const opt = document.createElement('option');
      opt.value = 'secret-co';
      opt.textContent = 'Secret Co (secret-co)';
      el.appendChild(opt);
      el.value = 'secret-co';
    });
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(/public organizations|Team for private/i);
  });

  async function stubSignedInIndividualAffiliate(page: Page) {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
      );
    });
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            organizations: [
              { id: 'p1', name: 'OSS Lab', slug: 'oss-lab', visibility: 'public' },
              { id: 'v1', name: 'Secret Co', slug: 'secret-co', visibility: 'private' },
            ],
          }),
        });
        return;
      }
      await route.continue();
    });
  }

  test('SITE-131 AC1 Individual shows public org select', async ({ page }) => {
    await stubSignedInIndividualAffiliate(page);
    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('individual-public-panel')).toBeVisible();
    const select = page.getByTestId('individual-public-org');
    await expect(select).toBeVisible();
    await expect(select.locator('option[value="oss-lab"]')).toHaveCount(1);
    await expect(page.getByTestId('individual-public-help')).toContainText(
      /Only public orgs appear here/i,
    );
  });

  test('SITE-131 AC2 private org targets rejected for free Individual', async ({
    page,
  }) => {
    await stubSignedInIndividualAffiliate(page);
    let checkoutCalled = false;
    await page.route('**/billing/checkout', async (route) => {
      checkoutCalled = true;
      await route.abort();
    });

    await page.goto('/checkout?tab=individual');
    const select = page.getByTestId('individual-public-org');
    await expect(select.locator('option[value="oss-lab"]')).toHaveCount(1);
    await expect(select.locator('option[value="secret-co"]')).toHaveCount(0);

    await page.evaluate(() => {
      const el = document.getElementById('individual-public-org') as HTMLSelectElement;
      const opt = document.createElement('option');
      opt.value = 'secret-co';
      opt.textContent = 'Secret Co (secret-co)';
      el.appendChild(opt);
      el.value = 'secret-co';
    });
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(
      /public organizations|Team for private/i,
    );
    expect(checkoutCalled).toBe(false);
  });

  test('public affiliate (SITE-131)', async ({ page }) => {
    await stubSignedInIndividualAffiliate(page);
    let checkoutCalled = false;
    await page.route('**/billing/checkout', async (route) => {
      checkoutCalled = true;
      await route.abort();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('individual-public-panel')).toBeVisible();
    const select = page.getByTestId('individual-public-org');
    await expect(select.locator('option[value="oss-lab"]')).toHaveCount(1);
    await expect(select.locator('option[value="secret-co"]')).toHaveCount(0);

    await select.selectOption('oss-lab');
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(/public org oss-lab/i);
    expect(checkoutCalled).toBe(false);

    await page.evaluate(() => {
      const el = document.getElementById('individual-public-org') as HTMLSelectElement;
      const opt = document.createElement('option');
      opt.value = 'secret-co';
      opt.textContent = 'Secret Co (secret-co)';
      el.appendChild(opt);
      el.value = 'secret-co';
    });
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(
      /public organizations|Team for private/i,
    );
    expect(checkoutCalled).toBe(false);
  });

  test('SITE-126: Self-hosted tab has download chrome; /license redirects', async ({ page }) => {
    await page.goto('/checkout?tab=self-hosted');
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
    await expect(page.locator('#license-server-url')).toBeVisible();
    await expect(page.locator('#license-org-ref')).toBeVisible();
    await expect(page.locator('#license-api-key')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toContainText(/Issue and download license/i);

    await page.goto('/license');
    await expect(page).toHaveURL(/\/checkout\?tab=self-hosted/);
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
  });

  test('SITE-123: three tabs and one CTA that follows the active tab', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-hub')).toBeVisible();
    await expect(page.getByTestId('checkout-tab-individual')).toBeVisible();
    await expect(page.getByTestId('checkout-tab-team')).toBeVisible();
    await expect(page.getByTestId('checkout-tab-self-hosted')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toHaveCount(1);

    await expect(page.getByTestId('checkout-tab-team')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('checkout-cta')).toContainText(/Stripe/i);

    await page.getByTestId('checkout-tab-individual').click();
    await expect(page.getByTestId('checkout-tab-individual')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toContainText(/RTMX account/i);

    await page.getByTestId('checkout-tab-self-hosted').click();
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
    await expect(page.getByTestId('checkout-hosted-shared')).toBeHidden();
    await expect(page.getByTestId('checkout-cta')).toContainText(/license/i);
    await expect(page).toHaveURL(/tab=self-hosted/);
  });

  test('anonymous CTA redirects to sign-in before calling billing', async ({ page }) => {
    let called = false;
    await page.route('**/billing/checkout', async (route) => {
      called = true;
      await route.abort();
    });
    await page.route('**/auth/providers', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ providers: ['github'] }),
      });
    });

    await page.goto('/checkout');
    await page.locator('#checkout-submit').click();
    await page.waitForURL(/\/login\?next=/);
    expect(called).toBe(false);
  });

  test('signed-in Team path requires org before calling billing', async ({ page }) => {
    let called = false;
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
      );
    });
    await page.route('**/orgs**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });
    await page.route('**/billing/checkout', async (route) => {
      called = true;
      await route.abort();
    });

    await page.goto('/checkout');
    await page.locator('#checkout-submit').click();
    await expect(page.locator('#checkout-message')).toContainText('required');
    expect(called).toBe(false);
  });

  test('asks an unauthenticated caller to create an organization', async ({ page }) => {
    await page.route('**/billing/checkout', async (route) => {
      await route.fulfill({ status: 401, body: 'Authentication required' });
    });

    await page.goto('/checkout');
    await page.locator('#org-ref').fill('acme');
    await page.locator('#api-key').fill('rtmx_ad_testkey');
    await page.locator('#checkout-submit').click();
    await expect(page.locator('#checkout-message')).toContainText('organization');
  });

  test('redirects to the Stripe Session URL the server returned', async ({ page }) => {
    await page.route('**/billing/checkout', async (route) => {
      expect(route.request().method()).toBe('POST');
      const body = route.request().postDataJSON();
      expect(body.offering).toBe('managed_sync');
      expect(body.tier).toBe('team');
      expect(body.org_id).toBe('acme');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          url: '/billing/success?session_id=cs_test_playwright',
          session_id: 'cs_test_playwright',
          metadata: { org_id: 'acme', offering: 'managed_sync', tier: 'team', quantity: '1' },
        }),
      });
    });

    await page.goto('/checkout');
    await page.locator('#org-ref').fill('acme');
    await page.locator('#api-key').fill('rtmx_ad_testkey');
    await page.locator('#checkout-submit').click();
    await page.waitForURL('**/billing/success?session_id=cs_test_playwright');
  });
});

test.describe('checkout success and cancel', () => {
  test('success does not mark the org paid itself', async ({ page }) => {
    let entitled = false;
    await page.route('**/billing/webhooks/**', async (route) => {
      entitled = true;
      await route.abort();
    });
    await page.route('**/billing/checkout', async (route) => {
      entitled = true;
      await route.abort();
    });
    await page.route('**/billing/fulfillment**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          sync_url: 'wss://sync.example.test/sync/acme/mvp',
          org_slug: 'acme',
          state: 'active',
        }),
      });
    });

    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.checkout',
        JSON.stringify({ server: 'https://sync.example.test', org: 'acme', apiKey: 'rtmx_ad_testkey' }),
      );
    });

    await page.goto('/billing/success?session_id=cs_test_playwright');
    await expect(page.locator('#credentials')).toContainText('wss://sync.example.test/sync/acme/mvp');
    expect(entitled).toBe(false);
    await expect(page.locator('body')).not.toContainText(/\b(?:4[0-9]{3}|card number|PAN)\b/i);
  });

  test('cancel explains nothing was charged', async ({ page }) => {
    await page.goto('/billing/cancel');
    await expect(page.locator('body')).toContainText('Nothing was charged');
    await expect(page.getByTestId('cancel-checkout-cta')).toHaveAttribute(
      'href',
      '/checkout',
    );
    await expect(page.getByTestId('cancel-checkout-cta')).toContainText(
      /14-day free trial/i,
    );
  });
});

async function seedCheckoutReturn(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem(
      'rtmx.checkout',
      JSON.stringify({
        server: 'https://sync.example.test',
        org: 'acme',
        apiKey: 'session-or-key',
      }),
    );
  });
}

test.describe('SITE-107 checkout success and cancel', () => {
  test('SITE-107 AC1 GET success does not mark paid', async ({ page }) => {
    const paidCalls: string[] = [];
    await page.route('**/billing/webhooks/**', async (route) => {
      paidCalls.push(route.request().url());
      await route.abort();
    });
    await page.route('**/billing/checkout', async (route) => {
      paidCalls.push(route.request().url());
      await route.abort();
    });
    await page.route('**/*stripe*/**', async (route) => {
      paidCalls.push(route.request().url());
      await route.abort();
    });
    await page.route('**/billing/fulfillment**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          sync_url: 'wss://sync.example.test/sync/acme/mvp',
          org_slug: 'acme',
          org_id: 'org-1',
          state: 'active',
        }),
      });
    });
    await seedCheckoutReturn(page);

    await page.goto('/billing/success?session_id=cs_test_playwright');
    await expect(page.locator('#credentials')).toContainText(
      'wss://sync.example.test/sync/acme/mvp',
    );
    expect(paidCalls).toEqual([]);
    await expect(page.locator('body')).not.toContainText(/\b(?:4[0-9]{3}|card number|PAN)\b/i);
  });

  test('SITE-107 AC2 PaaS success shows sync URL and one-time API key', async ({ page }) => {
    let minted = 0;
    await page.route('**/billing/fulfillment**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          sync_url: 'wss://sync.example.test/sync/acme/mvp',
          org_slug: 'acme',
          org_id: 'org-1',
          state: 'active',
        }),
      });
    });
    await page.route('**/keys', async (route) => {
      expect(route.request().method()).toBe('POST');
      expect(route.request().headers()['authorization']).toBe('Bearer session-or-key');
      const body = route.request().postDataJSON();
      expect(body.scope).toBe('write');
      expect(body.org_id).toBe('org-1');
      minted += 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'key-1',
          name: 'checkout-org-1',
          scope: 'write',
          key: 'rtmx_wr_once_only_secret',
          prefix: 'rtmx_wr_',
          org_id: 'org-1',
        }),
      });
    });
    await seedCheckoutReturn(page);

    await page.goto('/billing/success?session_id=cs_test_playwright');
    await expect(page.locator('#credentials')).toContainText(
      'wss://sync.example.test/sync/acme/mvp',
    );
    await expect(page.locator('#credentials')).toContainText('rtmx_wr_once_only_secret');
    await expect(page.locator('#success-message')).toContainText(/will not be shown again/i);
    expect(minted).toBe(1);
    await expect(page.locator('body')).not.toContainText(/\b(?:4[0-9]{3}|card number|PAN)\b/i);
  });

  test('SITE-107 AC3 cancel leaves the org unlicensed', async ({ page }) => {
    await page.goto('/billing/cancel');
    const copy = page.getByTestId('billing-cancel-copy');
    await expect(copy).toContainText('Nothing was charged');
    await expect(copy).toContainText('No hosted tenant was created');
    await expect(copy).toContainText(/stays unlicensed/i);
    await expect(page.getByTestId('cancel-checkout-cta')).toHaveAttribute('href', '/checkout');
  });

  test('SITE-107 AC4 Checkout Session uses billing success and cancel routes', async ({ page }) => {
    let sessionBody: { success_url?: string; cancel_url?: string } | null = null;
    await page.route('**/auth/providers**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ providers: [] }),
      });
    });
    await page.route('**/billing/checkout', async (route) => {
      sessionBody = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          url: '/billing/success?session_id=cs_test_playwright',
          session_id: 'cs_test_playwright',
        }),
      });
    });

    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-cta')).toBeEnabled();
    await page.locator('#org-ref').fill('acme');
    await page.locator('#api-key').fill('rtmx_ad_testkey');
    await page.getByTestId('checkout-cta').click();
    await page.waitForURL('**/billing/success?session_id=cs_test_playwright');
    expect(sessionBody?.success_url).toMatch(/\/billing\/success\?session_id=\{CHECKOUT_SESSION_ID\}$/);
    expect(sessionBody?.cancel_url).toMatch(/\/billing\/cancel$/);
    expect(sessionBody?.success_url).not.toMatch(/app\.rtmx\.ai/);
    expect(sessionBody?.cancel_url).not.toMatch(/app\.rtmx\.ai/);
  });

  test('success and cancel pages', async ({ page }) => {
    await page.route('**/billing/fulfillment**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          sync_url: 'wss://sync.example.test/sync/acme/mvp',
          org_slug: 'acme',
          org_id: 'org-1',
          state: 'active',
        }),
      });
    });
    await page.route('**/keys', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ key: 'rtmx_wr_once_only_secret', scope: 'write' }),
      });
    });
    await seedCheckoutReturn(page);

    await page.goto('/billing/success?session_id=cs_test_playwright');
    await expect(page.locator('#credentials')).toContainText(
      'wss://sync.example.test/sync/acme/mvp',
    );
    await expect(page.locator('#credentials')).toContainText('rtmx_wr_once_only_secret');

    await page.goto('/billing/cancel');
    await expect(page.getByTestId('billing-cancel-copy')).toContainText('Nothing was charged');
    await expect(page.getByTestId('billing-cancel-copy')).toContainText(
      'No hosted tenant was created',
    );
  });
});

test.describe('SITE-110 private-beta Team Checkout', () => {
  test('SITE-110 AC1 Team primary CTA is hosted Checkout', async ({ page }) => {
    await page.goto('/pricing');
    const teamCard = page.locator('.pricing-card', { hasText: 'Team' }).first();
    await expect(teamCard.getByRole('link', { name: /14-day free trial/i })).toHaveAttribute(
      'href',
      '/checkout',
    );
    await expect(teamCard.getByRole('link', { name: 'Self-managed license' })).toHaveAttribute(
      'href',
      '/checkout?tab=self-hosted',
    );
    await expect(teamCard.getByRole('link', { name: 'Join Waitlist' })).toHaveCount(0);
  });

  test('SITE-110 AC2 Enterprise CTA does not start Checkout', async ({ page }) => {
    await page.goto('/pricing');
    const enterprise = page.locator('.pricing-card', { hasText: 'Enterprise' }).first();
    await expect(enterprise.locator('.cta-button')).toHaveAttribute(
      'href',
      '/contact?intent=enterprise',
    );
    await expect(enterprise.locator('.cta-button')).not.toHaveAttribute('href', /checkout/);
    await expect(enterprise.getByRole('link', { name: /Talk to sales/i })).toBeVisible();
  });

  test('SITE-110 AC3 On-Prem CTA stays sales contact', async ({ page }) => {
    await page.goto('/pricing');
    const airGapped = page.locator('.pricing-card', { hasText: 'Air-gapped' }).first();
    await expect(airGapped.locator('.cta-button')).toHaveAttribute(
      'href',
      '/contact?intent=on-prem',
    );
    await expect(airGapped.locator('.cta-button')).not.toHaveAttribute('href', /checkout/);
    await expect(airGapped.locator('.cta-button')).not.toHaveAttribute('href', /mailto:/);
    await airGapped.getByRole('link', { name: /Talk to sales/i }).click();
    await expect(page).toHaveURL(/\/contact\?intent=on-prem/);
    await expect(page.locator('form')).toBeVisible();
  });

  test('SITE-110 AC4 pricing chrome says Team Sync is available', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page.locator('.coming-soon-badge')).toHaveText('Team Sync Available');
    await expect(page.locator('body')).not.toContainText(/Sync has not launched/i);
    await expect(page.locator('body')).not.toContainText(/when RTMX Sync launches/i);
    const teamCard = page.locator('.pricing-card', { hasText: 'Team' }).first();
    await expect(teamCard.locator('a[href="#waitlist"]')).toHaveCount(0);
    await expect(teamCard.getByRole('link', { name: /14-day free trial/i })).toHaveAttribute(
      'href',
      '/checkout',
    );
  });

  test('SITE-110 AC5 waitlist is Enterprise interest copy', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page.locator('#waitlist')).toContainText(/Enterprise interest/i);
    await expect(page.locator('#waitlist-form')).toBeVisible();
    await expect(page.locator('#waitlist')).toContainText(/14-day free trial/i);
    await expect(page.locator('#waitlist')).not.toContainText(/when RTMX Sync launches/i);
  });

  test('SITE-110 AC6 no Enterprise self-serve Stripe Price', async ({ page }) => {
    await page.goto('/pricing');
    const enterprise = page.locator('.pricing-card', { hasText: 'Enterprise' }).first();
    await expect(enterprise.getByRole('link', { name: /Talk to sales/i })).toHaveAttribute(
      'href',
      '/contact?intent=enterprise',
    );
    await expect(enterprise.locator('a[href*="checkout"]')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(/Enterprise Checkout/i);
    await expect(page.locator('body')).not.toContainText(/price_/i);
    await expect(page.getByRole('link', { name: /Buy Enterprise/i })).toHaveCount(0);
  });

  test('team checkout primary', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page.locator('.coming-soon-badge')).toHaveText('Team Sync Available');
    const teamCard = page.locator('.pricing-card', { hasText: 'Team' }).first();
    await expect(teamCard.getByRole('link', { name: /14-day free trial/i })).toHaveAttribute(
      'href',
      '/checkout',
    );
    await expect(teamCard.getByRole('link', { name: 'Self-managed license' })).toHaveAttribute(
      'href',
      '/checkout?tab=self-hosted',
    );
    await expect(page.locator('#waitlist')).toContainText(/Enterprise interest/i);
  });

  test('enterprise not checkout', async ({ page }) => {
    await page.goto('/pricing');
    const enterprise = page.locator('.pricing-card', { hasText: 'Enterprise' }).first();
    await expect(enterprise.locator('.cta-button')).toHaveAttribute(
      'href',
      '/contact?intent=enterprise',
    );
    await expect(enterprise.locator('.cta-button')).not.toHaveAttribute('href', /checkout/);
    const airGapped = page.locator('.pricing-card', { hasText: 'Air-gapped' }).first();
    await expect(airGapped.locator('.cta-button')).toHaveAttribute(
      'href',
      '/contact?intent=on-prem',
    );
    await expect(airGapped.locator('.cta-button')).not.toHaveAttribute('href', /checkout/);
    await expect(page.locator('body')).not.toContainText(/Enterprise Checkout/i);
  });
});

test.describe('customer billing portal', () => {
  test('unauthenticated visitors see sign-in, not API-key form primary', async ({ page }) => {
    let called = false;
    await page.route('**/billing/portal', async (route) => {
      called = true;
      await route.fulfill({ status: 401, body: 'Authentication required' });
    });

    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-signed-out')).toBeVisible();
    await expect(
      page.getByTestId('billing-signed-out').getByRole('link', { name: /Sign in/i }),
    ).toBeVisible();
    await expect(page.locator('#org-ref')).toBeHidden();
    expect(called).toBe(false);
  });

  test('advanced API-key path still opens Stripe portal URL', async ({ page }) => {
    await page.route('**/billing/portal', async (route) => {
      expect(route.request().method()).toBe('POST');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          url: '/billing/success?from=portal',
          session_id: 'bps_test_playwright',
          note: 'Cancel takes effect at period end',
        }),
      });
    });

    await page.goto('/billing/manage');
    await page.getByTestId('billing-advanced').locator('summary').click();
    await page.locator('#org-ref').fill('acme');
    await page.locator('#api-key').fill('rtmx_ad_testkey');
    await page.locator('#portal-submit').click();
    await page.waitForURL('**/billing/success?from=portal');
  });

  test('SITE-145/146: signed-in billing home shows plan, history, muted CTAs', async ({
    page,
  }) => {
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
          invoices: [
            {
              id: 'in_1',
              created: '2026-10-01T00:00:00+00:00',
              amount_paid: 4900,
              currency: 'usd',
              status: 'paid',
              hosted_invoice_url: 'https://invoice.stripe.com/i/test',
            },
          ],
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

    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-home')).toBeVisible();
    await expect(page.getByTestId('billing-plan-card')).toContainText('team');
    await expect(page.getByTestId('billing-plan-card')).toContainText('active');
    await expect(page.getByTestId('billing-history')).toContainText('paid');
    await expect(page.getByTestId('open-stripe-portal')).toBeVisible();
    await expect(page.getByTestId('upgrade-team-cta')).toBeHidden();
    await expect(page.getByTestId('self-host-cta')).toBeVisible();
    await expect(page.getByTestId('self-host-cta')).toHaveAttribute(
      'href',
      '/checkout?tab=self-hosted',
    );
    // API key fields stay collapsed under Advanced
    await expect(page.locator('#api-key')).toBeHidden();
  });

  test('SITE-146: free path shows muted Upgrade to Team CTA', async ({ page }) => {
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
            { id: 'org-p', name: 'OSS', slug: 'oss', role: 'owner', visibility: 'public' },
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
          org_id: 'org-p',
          org_slug: 'oss',
          entitlement_source: 'public_org',
          status: 'public_org',
          team_active: false,
          tier: null,
          quantity: null,
          invoices: [],
        }),
      });
    });
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session', email: 'free@example.com' }),
      );
    });
    await page.goto('/billing/manage');
    await expect(page.getByTestId('upgrade-team-cta')).toBeVisible();
    await expect(page.getByTestId('upgrade-team-cta')).toHaveAttribute('href', /tab=team/);
    await expect(page.getByTestId('self-host-cta')).toBeVisible();
  });

  test('SITE-108 AC1 signed-in portal CTA posts billing portal and redirects', async ({
    page,
  }) => {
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
          invoices: [],
        }),
      });
    });
    await page.route('https://billing.stripe.com/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body>stripe billing portal</body></html>',
      });
    });
    let portalPost: { method: string; auth: string | undefined; body: Record<string, string> } | null =
      null;
    await page.route('**/billing/portal', async (route) => {
      const request = route.request();
      portalPost = {
        method: request.method(),
        auth: request.headers()['authorization'],
        body: request.postDataJSON() as Record<string, string>,
      };
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          url: 'https://billing.stripe.com/p/session/bps_test_site108',
          session_id: 'bps_test_site108',
          note: 'Cancel takes effect at period end; writes stay allowed until then.',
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

    await page.goto('/billing/manage');
    await expect(page.getByTestId('open-stripe-portal')).toBeVisible();
    await page.getByTestId('open-stripe-portal').click();
    await page.waitForURL(/billing\.stripe\.com\/p\/session\/bps_test_site108/);
    expect(portalPost).not.toBeNull();
    expect(portalPost?.method).toBe('POST');
    expect(portalPost?.auth).toBe('Bearer test-session');
    expect(portalPost?.body.org_id).toBe('org-1');
    expect(portalPost?.body.return_url).toMatch(/\/billing\/manage$/);
  });

  test('SITE-108 AC2 unauthenticated visitors cannot open a portal session', async ({
    page,
  }) => {
    let called = false;
    await page.route('**/billing/portal', async (route) => {
      called = true;
      await route.fulfill({ status: 401, body: 'Authentication required' });
    });

    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-signed-out')).toBeVisible();
    await expect(page.getByTestId('open-stripe-portal')).toBeHidden();
    await expect(
      page.getByTestId('billing-signed-out').getByRole('link', { name: /Sign in/i }),
    ).toHaveAttribute('href', '/login?next=/billing/manage');
    expect(called).toBe(false);
  });

  test('SITE-108 AC3 billing copy states cancel takes effect at period end', async ({
    page,
  }) => {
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
          quantity: 3,
          invoices: [],
        }),
      });
    });
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session', email: 'owner@example.com' }),
      );
    });

    await page.goto('/billing/manage');
    await expect(page.getByTestId('open-stripe-portal')).toBeVisible();
    await expect(page.locator('.billing-actions')).toContainText(
      /cancel \(takes effect at period end\)/i,
    );
    await expect(page.locator('body')).toContainText(/never collects a card number/i);
    await expect(page.locator('input[autocomplete="cc-number"]')).toHaveCount(0);
    await expect(page.locator('input[name="card"]')).toHaveCount(0);
  });

  test('billing manage portal', async ({ page }) => {
    let portalCalls = 0;
    await page.route('**/billing/portal', async (route) => {
      portalCalls += 1;
      expect(route.request().method()).toBe('POST');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          url: 'https://billing.stripe.com/p/session/bps_cover_site108',
          session_id: 'bps_cover_site108',
        }),
      });
    });

    await page.goto('/billing/manage');
    await expect(page.getByTestId('billing-signed-out')).toBeVisible();
    await expect(page.getByTestId('open-stripe-portal')).toBeHidden();
    expect(portalCalls).toBe(0);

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
          quantity: 3,
          invoices: [],
        }),
      });
    });
    await page.route('https://billing.stripe.com/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body>stripe billing portal</body></html>',
      });
    });
    await page.evaluate(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session', email: 'owner@example.com' }),
      );
    });
    await page.goto('/billing/manage');
    await expect(page.getByTestId('open-stripe-portal')).toBeVisible();
    await expect(page.locator('.billing-actions')).toContainText(
      /cancel \(takes effect at period end\)/i,
    );
    await expect(page.locator('body')).toContainText(/never collects a card number/i);
    await page.getByTestId('open-stripe-portal').click();
    await page.waitForURL(/billing\.stripe\.com\/p\/session\/bps_cover_site108/);
    expect(portalCalls).toBe(1);
  });
});

test.describe('SITE-112 self-serve managed checkout', () => {
  test('SITE-112 AC1 anonymous visitors browse checkout and sign in on CTA', async ({
    page,
  }) => {
    await page.route('**/auth/providers**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ providers: ['github', 'google'] }),
      });
    });
    await page.route('**/auth/login/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          authorization_url: 'https://github.com/login/oauth/authorize?state=x',
          state: 'x',
          provider: 'github',
          next: '/checkout',
        }),
      });
    });

    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-hub')).toBeVisible();
    await expect(page.getByTestId('checkout-tabs')).toBeVisible();
    await expect(page.getByTestId('hosted-oauth-help')).toBeVisible();
    await expect(page.locator('#api-key-field')).toBeHidden();
    await expect(page.locator('#org-manual-field')).toBeHidden();
    await expect(page.getByTestId('hosted-oauth-help')).toContainText(/Sign in/i);
    await expect(page.getByTestId('hosted-oauth-help')).not.toContainText(/paste an ops-issued/i);
    await page.getByTestId('checkout-tab-individual').click();
    await expect(page).toHaveURL(/tab=individual/);
    await page.getByTestId('checkout-cta').click();
    await page.waitForURL(/\/login\?next=/);
    expect(new URL(page.url()).searchParams.get('next')).toBe('/checkout?tab=individual');

    await page.goto('/checkout?tab=team');
    await expect(page.getByTestId('hosted-oauth-help')).toBeVisible();
    await page.getByTestId('checkout-cta').click();
    await page.waitForURL(/\/login\?next=/);
    expect(new URL(page.url()).searchParams.get('next')).toBe('/checkout?tab=team');
  });

  test('SITE-112 AC1 OAuth unconfigured keeps the private-beta key path', async ({
    page,
  }) => {
    await page.route('**/auth/providers**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ providers: [] }),
      });
    });
    await page.goto('/checkout');
    await expect(page.locator('#api-key')).toBeVisible();
    await expect(page.locator('#org-ref')).toBeVisible();
    await expect(page.getByTestId('hosted-oauth-help')).toBeHidden();
  });

  test('SITE-112 AC2 signed-in buyer can create or select an organization', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'session-test', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    const orgs: Array<{ id: string; name: string; slug: string }> = [
      { id: 'o1', name: 'Acme', slug: 'acme' },
    ];
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: orgs }),
        });
        return;
      }
      if (route.request().method() === 'POST') {
        expect(route.request().headers()['authorization']).toBe('Bearer session-test');
        const created = { id: 'o2', name: 'Globex', slug: 'globex' };
        orgs.push(created);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(created),
        });
        return;
      }
      await route.fallback();
    });

    await page.goto('/checkout');
    await expect(page.locator('#org-session-panel')).toBeVisible();
    await expect(page.locator('#org-select')).toContainText('Acme');
    await expect(page.locator('#api-key-field')).toBeHidden();
    await page.locator('#org-select').selectOption('__create__');
    await page.getByTestId('org-create-name').fill('Globex');
    await page.getByTestId('org-create').click();
    await expect(page.locator('#org-select')).toHaveValue('globex');
  });

  test('SITE-112 AC3 buyer can mint an admin key or start Checkout with the session', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'session-test', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            organizations: [{ id: 'o1', name: 'Acme', slug: 'acme' }],
          }),
        });
        return;
      }
      await route.fallback();
    });
    let minted = false;
    await page.route('**/keys', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.fallback();
        return;
      }
      minted = true;
      expect(route.request().headers()['authorization']).toBe('Bearer session-test');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'k1',
          name: 'checkout-acme',
          scope: 'admin',
          key: 'rtmx_ad_once-secret',
          prefix: 'rtmx_ad_',
        }),
      });
    });
    let checkoutBearer = '';
    await page.route('**/billing/checkout', async (route) => {
      checkoutBearer = route.request().headers()['authorization'] || '';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          url: '/billing/success?session_id=cs_test_site112',
          session_id: 'cs_test_site112',
        }),
      });
    });

    await page.goto('/checkout');
    await expect(page.locator('#key-mint')).toBeEnabled();
    await page.locator('#key-mint').click();
    await expect(page.locator('#key-once')).toContainText('rtmx_ad_once-secret');
    await expect(page.locator('#key-once-help')).toBeVisible();
    expect(minted).toBe(true);
    await expect(page.locator('#api-key-field')).toBeHidden();

    await page.getByTestId('checkout-cta').click();
    await page.waitForURL('**/billing/success?session_id=cs_test_site112');
    expect(checkoutBearer).toBe('Bearer session-test');
  });

  test('SITE-112 AC4 hosted checkout and billing manage pin the sync host', async ({
    page,
  }) => {
    await page.goto('/checkout');
    const checkoutServer = page.locator('#server-url');
    await expect(checkoutServer).toHaveAttribute('type', 'hidden');
    await expect(checkoutServer).toHaveValue(/sync\.rtmx\.ai/);
    await expect(page.locator('input[type="url"]#server-url')).toHaveCount(0);
    await expect(page.getByText('RTMX Sync server')).toHaveCount(0);

    await page.goto('/billing/manage');
    const billingServer = page.locator('#server-url');
    await expect(billingServer).toHaveAttribute('type', 'hidden');
    await expect(page.locator('input[type="url"]')).toHaveCount(0);
    await expect(page.getByText('RTMX Sync server')).toHaveCount(0);
  });

  test('self-serve managed checkout funnel', async ({ page }) => {
    await page.route('**/auth/providers**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ providers: ['github'] }),
      });
    });
    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-tabs')).toBeVisible();
    await expect(page.getByTestId('hosted-oauth-help')).toBeVisible();
    await expect(page.locator('#api-key-field')).toBeHidden();
    await expect(page.locator('#server-url')).toHaveAttribute('type', 'hidden');
    await page.getByTestId('checkout-cta').click();
    await page.waitForURL(/\/login\?next=/);
    expect(new URL(page.url()).searchParams.get('next')).toMatch(/\/checkout/);

    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'session-test', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    await page.route('**/orgs', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          organizations: [{ id: 'o1', name: 'Acme', slug: 'acme' }],
        }),
      });
    });
    await page.goto('/checkout');
    await expect(page.locator('#org-session-panel')).toBeVisible();
    await expect(page.locator('#key-mint')).toBeVisible();
    await expect(page.locator('#api-key-field')).toBeHidden();
  });

  test('SITE-112 AC6 self-managed license path keeps an editable server URL', async ({
    page,
  }) => {
    await page.goto('/license');
    await expect(page).toHaveURL(/\/checkout\?tab=self-hosted/);
    const server = page.locator('#license-server-url');
    await expect(server).toBeVisible();
    await expect(server).toHaveAttribute('type', 'url');
    await expect(server).toBeEditable();
    await server.fill('https://sync.example.com');
    await expect(server).toHaveValue('https://sync.example.com');
    await expect(page.locator('#server-url')).toHaveAttribute('type', 'hidden');
  });
});

test.describe('SITE-123 unified purchase hub', () => {
  test('SITE-123 AC1 checkout shows Individual Team and Self-managed tabs', async ({
    page,
  }) => {
    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-hub')).toBeVisible();
    await expect(page.getByTestId('checkout-tabs')).toBeVisible();
    await expect(page.getByTestId('checkout-tab-individual')).toHaveText('Individual');
    await expect(page.getByTestId('checkout-tab-team')).toHaveText('Team');
    await expect(page.getByTestId('checkout-tab-self-hosted')).toHaveText('Self-managed');
    await expect(page.getByTestId('checkout-tab-individual')).toHaveAttribute(
      'data-tab',
      'individual',
    );
    await expect(page.getByTestId('checkout-tab-team')).toHaveAttribute('data-tab', 'team');
    await expect(page.getByTestId('checkout-tab-self-hosted')).toHaveAttribute(
      'data-tab',
      'self-hosted',
    );
  });

  test('SITE-123 AC2 checkout has exactly one primary CTA', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-cta')).toHaveCount(1);
    await expect(page.locator('#checkout-submit')).toHaveCount(1);
    await expect(page.getByTestId('checkout-hub').locator('button[type="submit"]')).toHaveCount(
      1,
    );
  });

  test('SITE-123 AC3 CTA label follows Stripe or license for the active tab', async ({
    page,
  }) => {
    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-tab-team')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue to Stripe Checkout');

    await page.getByTestId('checkout-tab-individual').click();
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue with your RTMX account');

    await page.getByTestId('checkout-tab-self-hosted').click();
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Issue and download license');
  });

  test('unified purchase hub (SITE-123)', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-tabs')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toHaveCount(1);
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue to Stripe Checkout');

    await page.getByTestId('checkout-tab-individual').click();
    await expect(page).toHaveURL(/tab=individual/);
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue with your RTMX account');

    await page.getByTestId('checkout-tab-self-hosted').click();
    await expect(page).toHaveURL(/tab=self-hosted/);
    await expect(page.getByTestId('checkout-hosted-shared')).toBeHidden();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Issue and download license');

    await page.getByTestId('checkout-tab-team').click();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue to Stripe Checkout');
    await expect(page.getByTestId('checkout-cta')).toHaveCount(1);
  });
});

test.describe('SITE-129 individual account copy', () => {
  test('SITE-129 AC1 Individual tab has no seat-locked chrome', async ({ page }) => {
    await page.goto('/checkout?tab=individual');
    const panel = page.getByTestId('checkout-panel-individual');
    await expect(panel).toBeVisible();
    await expect(panel).not.toContainText(/Seats locked/i);
    await expect(panel).not.toContainText(/1 seat/i);
    await expect(panel).not.toContainText(/quantity 1/i);
    await expect(page.getByTestId('checkout-cta')).not.toContainText(/1 seat/i);
    await expect(page.locator('#quantity')).toBeHidden();
  });

  test('SITE-129 AC2 Individual lede and CTA are account-oriented', async ({ page }) => {
    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('individual-lede')).toContainText(
      'Your RTMX account is how you use Sync and collaborate with others.',
    );
    await expect(page.getByTestId('individual-account-note')).toContainText(
      'not a seat pack, not a personal org purchase',
    );
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue with your RTMX account');
  });

  test('individual account copy (SITE-129)', async ({ page }) => {
    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('individual-lede')).toContainText(/RTMX account/i);
    await expect(page.getByTestId('individual-account-note')).toContainText(/not a seat/i);
    await expect(page.getByTestId('checkout-panel-individual')).not.toContainText(/Seats locked/i);
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue with your RTMX account');
    await expect(page.getByTestId('checkout-cta')).not.toContainText(/1 seat/i);
  });
});

test.describe('SITE-124 collapsed org UI', () => {
  async function seedSignedInCheckout(
    page: Page,
    organizations: Array<{ id: string; name: string; slug: string }>,
  ): Promise<void> {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations }),
        });
        return;
      }
      await route.fallback();
    });
  }

  test('SITE-124 AC1 zero orgs shows create-only without an org select', async ({
    page,
  }) => {
    await seedSignedInCheckout(page, []);
    await page.goto('/checkout');
    await expect(page.getByTestId('org-session-panel')).toBeVisible();
    await expect(page.getByTestId('org-select-wrap')).toBeHidden();
    await expect(page.getByTestId('org-create-wrap')).toBeVisible();
    await expect(page.getByTestId('org-create-name')).toBeVisible();
    await expect(page.getByTestId('org-create')).toHaveText('Create organization');
    await expect(page.getByTestId('org-help-empty')).toBeVisible();
  });

  test('SITE-124 AC2 memberships show one selector with create as an option', async ({
    page,
  }) => {
    await seedSignedInCheckout(page, [{ id: 'o1', name: 'Acme', slug: 'acme' }]);
    await page.goto('/checkout');
    await expect(page.getByTestId('org-select-wrap')).toBeVisible();
    await expect(page.getByTestId('org-create-wrap')).toBeHidden();
    const select = page.getByTestId('org-select');
    await expect(select).toHaveValue('acme');
    await expect(select.locator('option[value="__create__"]')).toHaveCount(1);
    await expect(select.locator('option[value="__create__"]')).toHaveText(
      'Create new organization…',
    );
    await select.selectOption('__create__');
    await expect(page.getByTestId('org-create-wrap')).toBeVisible();
    await expect(page.getByTestId('org-select-wrap')).toBeVisible();
  });

  test('SITE-124 AC3 creating an org selects it for Checkout', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    const orgs: Array<{ id: string; name: string; slug: string }> = [];
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: orgs }),
        });
        return;
      }
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON() as { name?: string };
        const created = {
          id: 'o2',
          name: body.name || 'Globex',
          slug: 'globex',
        };
        orgs.push(created);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(created),
        });
        return;
      }
      await route.fallback();
    });

    await page.goto('/checkout');
    await expect(page.getByTestId('org-create-wrap')).toBeVisible();
    await page.getByTestId('org-create-name').fill('Globex');
    await page.getByTestId('org-create').click();
    await expect(page.locator('#checkout-message')).toContainText(/Created organization Globex/i);
    await expect(page.getByTestId('org-select-wrap')).toBeVisible();
    await expect(page.getByTestId('org-select')).toHaveValue('globex');
    await expect(page.getByTestId('org-create-wrap')).toBeHidden();
  });

  test('collapsed org UI (SITE-124)', async ({ page }) => {
    await seedSignedInCheckout(page, []);
    await page.goto('/checkout');
    await expect(page.getByTestId('org-select-wrap')).toBeHidden();
    await expect(page.getByTestId('org-create-wrap')).toBeVisible();
    await expect(page.getByTestId('org-create')).toHaveText('Create organization');

    await seedSignedInCheckout(page, [{ id: 'o1', name: 'Acme', slug: 'acme' }]);
    await page.reload();
    await expect(page.getByTestId('org-select-wrap')).toBeVisible();
    await expect(page.getByTestId('org-create-wrap')).toBeHidden();
    await expect(page.getByTestId('org-select').locator('option[value="__create__"]')).toHaveCount(
      1,
    );
  });
});

test.describe('SITE-125 individual path', () => {
  test('SITE-125 AC1 Individual tab is the superseded account-first path', async ({
    page,
  }) => {
    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('individual-lede')).toContainText(/RTMX account/i);
    await expect(page.getByTestId('individual-account-note')).toContainText(
      'not a seat pack, not a personal org purchase',
    );
    await expect(page.getByTestId('checkout-hosted-shared')).toBeHidden();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue with your RTMX account');
  });

  test('SITE-125 AC2 Individual does not create or reuse a personal org', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    let orgPosts = 0;
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'POST') {
        orgPosts += 1;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 'x', name: 'Should Not Create', slug: 'x' }),
        });
        return;
      }
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      await route.fallback();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('personal-org-status')).toContainText(/buyer@example.com|Signed in/i);
    await expect(page.getByTestId('org-session-panel')).toBeHidden();
    expect(orgPosts).toBe(0);
  });

  test('SITE-125 AC3 Individual does not start Team quantity-1 Checkout', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      await route.fallback();
    });
    let checkoutBody: { quantity?: number; offering?: string } | null = null;
    await page.route('**/billing/checkout', async (route) => {
      checkoutBody = route.request().postDataJSON() as { quantity?: number; offering?: string };
      await route.abort();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.locator('#quantity')).toBeHidden();
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(/public organization/i);
    expect(checkoutBody).toBeNull();
  });

  test('individual path (SITE-125)', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    let orgPosts = 0;
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'POST') {
        orgPosts += 1;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 'x', name: 'Should Not Create', slug: 'x' }),
        });
        return;
      }
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      await route.fallback();
    });
    let checkoutCalled = false;
    await page.route('**/billing/checkout', async (route) => {
      checkoutCalled = true;
      await route.abort();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('individual-account-note')).toContainText(
      'not a seat pack, not a personal org purchase',
    );
    await expect(page.getByTestId('checkout-hosted-shared')).toBeHidden();
    await expect(page.locator('#quantity')).toBeHidden();
    expect(orgPosts).toBe(0);
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(/public organization/i);
    expect(checkoutCalled).toBe(false);
    expect(orgPosts).toBe(0);
  });
});

test.describe('SITE-126 self-hosted tab', () => {
  test('SITE-126 AC1 Self-hosted tab embeds issue and download chrome', async ({
    page,
  }) => {
    await page.goto('/checkout?tab=self-hosted');
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
    await expect(page.getByTestId('checkout-tab-self-hosted')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page.locator('#license-server-url')).toBeVisible();
    await expect(page.locator('#license-server-url')).toBeEditable();
    await expect(page.locator('#license-org-ref')).toBeVisible();
    await expect(page.locator('#license-api-key')).toBeVisible();
    await expect(page.locator('#license-tier')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Issue and download license');
  });

  test('SITE-126 AC2 /license redirects to the Self-hosted tab', async ({ page }) => {
    await page.goto('/license');
    await expect(page).toHaveURL(/\/checkout\?tab=self-hosted/);
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
    await expect(page.getByTestId('checkout-tab-self-hosted')).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('SITE-126 AC3 Pricing Self-managed license reaches the Self-hosted tab', async ({
    page,
  }) => {
    await page.goto('/pricing');
    const teamCard = page.locator('.pricing-card', { hasText: 'Team' }).first();
    await expect(teamCard.getByRole('link', { name: 'Self-managed license' })).toHaveAttribute(
      'href',
      '/checkout?tab=self-hosted',
    );
    await teamCard.getByRole('link', { name: 'Self-managed license' }).click();
    await expect(page).toHaveURL(/\/checkout\?tab=self-hosted/);
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Issue and download license');
  });

  test('self-hosted tab (SITE-126)', async ({ page }) => {
    await page.goto('/checkout?tab=self-hosted');
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
    await expect(page.locator('#license-server-url')).toBeVisible();
    await expect(page.locator('#license-org-ref')).toBeVisible();
    await expect(page.locator('#license-api-key')).toBeVisible();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Issue and download license');

    await page.route('**/licenses/acme', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ org_id: 'acme', tier: 'team', state: 'active' }),
      });
    });
    await page.route('**/licenses/acme/download', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ payload: 'cGF5bG9hZA', signature: 'c2ln', key_id: 'k1' }),
      });
    });
    await page.locator('#license-server-url').fill('https://sync.example.com');
    await page.locator('#license-org-ref').fill('acme');
    await page.locator('#license-api-key').fill('rtmx_ad_testkey');
    const download = page.waitForEvent('download');
    await page.getByTestId('checkout-cta').click();
    expect((await download).suggestedFilename()).toBe('license.json');

    await page.goto('/license');
    await expect(page).toHaveURL(/\/checkout\?tab=self-hosted/);
    await expect(page.getByTestId('checkout-panel-self-hosted')).toBeVisible();
  });
});

test.describe('SITE-130 no personal org', () => {
  test('SITE-130 AC1 Individual does not create a Personal-named org', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    const createdNames: string[] = [];
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON() as { name?: string };
        createdNames.push(body.name || '');
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 'x', name: body.name || 'x', slug: 'x' }),
        });
        return;
      }
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      await route.fallback();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('org-session-panel')).toBeHidden();
    await expect(page.getByTestId('org-create')).toBeHidden();
    await expect(page.getByTestId('checkout-hosted-shared')).toBeHidden();
    expect(createdNames).toEqual([]);
    expect(createdNames.some((name) => /personal/i.test(name))).toBe(false);
  });

  test('SITE-130 AC2 Individual does not default to Team Checkout quantity 1', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      await route.fallback();
    });
    let checkoutBody: { quantity?: number; offering?: string } | null = null;
    await page.route('**/billing/checkout', async (route) => {
      checkoutBody = route.request().postDataJSON() as { quantity?: number; offering?: string };
      await route.abort();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.locator('#quantity')).toBeHidden();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue with your RTMX account');
    await expect(page.getByTestId('checkout-cta')).not.toContainText(/Stripe/i);
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(/public organization/i);
    expect(checkoutBody).toBeNull();
  });

  test('SITE-130 AC3 entering Individual does not POST a personal org', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    let orgPosts = 0;
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'POST') {
        orgPosts += 1;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 'x', name: 'Personal', slug: 'personal' }),
        });
        return;
      }
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      await route.fallback();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('personal-org-status')).toContainText(
      /buyer@example.com|Signed in/i,
    );
    expect(orgPosts).toBe(0);
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(/public organization/i);
    expect(orgPosts).toBe(0);
  });

  test('no personal org (SITE-130)', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({ token: 'test-session-token', email: 'buyer@example.com' }),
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
          tier: 'free',
        }),
      });
    });
    let orgPosts = 0;
    await page.route('**/orgs', async (route) => {
      if (route.request().method() === 'POST') {
        orgPosts += 1;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 'x', name: 'Personal', slug: 'personal' }),
        });
        return;
      }
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: [] }),
        });
        return;
      }
      await route.fallback();
    });
    let checkoutCalled = false;
    await page.route('**/billing/checkout', async (route) => {
      checkoutCalled = true;
      await route.abort();
    });

    await page.goto('/checkout?tab=individual');
    await expect(page.getByTestId('checkout-panel-individual')).toBeVisible();
    await expect(page.getByTestId('org-session-panel')).toBeHidden();
    await expect(page.getByTestId('checkout-hosted-shared')).toBeHidden();
    await expect(page.locator('#quantity')).toBeHidden();
    await expect(page.getByTestId('checkout-cta')).toHaveText('Continue with your RTMX account');
    expect(orgPosts).toBe(0);
    await page.getByTestId('checkout-cta').click();
    await expect(page.locator('#checkout-message')).toContainText(/public organization/i);
    expect(orgPosts).toBe(0);
    expect(checkoutCalled).toBe(false);
  });
});







