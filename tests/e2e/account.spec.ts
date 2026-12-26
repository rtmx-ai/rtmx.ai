import { test, expect, type Page } from '@playwright/test';

/**
 * REQ-SITE-115 / REQ-MONO-023c: /account management page.
 * Left-tab layout: inactive panels use [hidden]; select a tab before asserting.
 */

async function selectAccountTab(page: Page, tab: string) {
  await page.locator(`.account-tab[data-tab="${tab}"]`).click();
  await expect(page.locator(`#panel-${tab}`)).toBeVisible();
}

async function stubSignedInAdoption133(
  page: Page,
  options: {
    memberships?: { id: string; name: string; slug: string; visibility: string }[];
    onJoin?: () => void;
  } = {},
) {
  let memberships = options.memberships ?? [];
  const adoptionUrls: string[] = [];
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'u1',
        email: 'buyer@example.com',
        display_name: 'Buyer',
        tier: 'free',
      }),
    });
  });
  await page.route('**/orgs/rtmx-ai/join', async (route) => {
    options.onJoin?.();
    memberships = [
      { id: 'p1', name: 'rtmx-ai', slug: 'rtmx-ai', visibility: 'public' },
    ];
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'p1',
        name: 'rtmx-ai',
        slug: 'rtmx-ai',
        visibility: 'public',
        role: 'member',
      }),
    });
  });
  await page.route('**/orgs', async (route) => {
    if (route.request().url().includes('/join') || route.request().url().includes('/auth/github')) {
      await route.fallback();
      return;
    }
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ organizations: memberships }),
      });
      return;
    }
    await route.fallback();
  });
  await page.route('**/adoption', async (route) => {
    adoptionUrls.push(route.request().url());
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        schema_version: 'adoption-v1',
        entries: [
          {
            external_ref: 'github.com/rtmx-ai/rtmx',
            provider: 'github',
            org_slug: 'rtmx-ai',
            room: 'main',
            visibility: 'public',
            last_seen_at: '2026-10-18T00:00:00Z',
            source: 'seed',
          },
        ],
      }),
    });
  });
  await page.route(/\/auth\/github\/orgs$/, async (route) => {
    if (route.request().url().includes('/affiliate')) {
      await route.fallback();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ orgs: [] }),
    });
  });
  await page.route('**/connections', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ connections: [] }),
    });
  });
  await page.addInitScript(() => {
    sessionStorage.setItem(
      'rtmx.session',
      JSON.stringify({
        token: 'test-session',
        email: 'buyer@example.com',
        display_name: 'Buyer',
        user_id: 'u1',
      }),
    );
  });
  return { adoptionUrls };
}

test.describe('account page', () => {
  test('unauthenticated visitors redirect to login', async ({ page }) => {
    await page.goto('/account');
    await page.waitForURL(/\/login\?next=/);
    expect(page.url()).toContain('next=%2Faccount');
  });

  test('signed-in visitors see profile and connections chrome', async ({ page }) => {
    await page.route(/\/orgs$/, async (route) => {
      // /auth/github/orgs also ends with /orgs — do not steal that route
      if (route.request().url().includes('/auth/github')) {
        await route.fallback();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          organizations: [{ id: '1', name: 'Acme', slug: 'acme', role: 'owner' }],
        }),
      });
    });
    await page.route('**/connections', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ connections: [] }),
      });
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

    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer Example',
        }),
      );
    });
    await page.goto('/account');

    await expect(page.locator('#account-display-name')).toHaveText('Buyer Example');
    await expect(page.locator('#account-email')).toHaveText('buyer@example.com');

    await selectAccountTab(page, 'organizations');
    await expect(page.locator('#org-list')).toContainText('Acme');
    await expect(page.locator('#org-list')).toContainText('owner');
    await expect(page.getByTestId('org-admin-acme')).toHaveAttribute(
      'href',
      '/orgs/admin?slug=acme',
    );

    await selectAccountTab(page, 'connections');
    await expect(page.locator('#connect-asana')).toBeVisible();
    await expect(page.getByTestId('github-fab')).toBeHidden();
  });

  test('member role does not show Admin link (public join)', async ({ page }) => {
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
            { id: '1', name: 'rtmx-ai', slug: 'rtmx-ai', visibility: 'public', role: 'member' },
          ],
        }),
      });
    });
    await page.route('**/connections', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ connections: [] }),
      });
    });
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
        }),
      });
    });
    await page.route('**/adoption', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ schema_version: 'adoption-v1', entries: [] }),
      });
    });
    await page.route('**/auth/github/orgs', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ orgs: [] }),
      });
    });
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
        }),
      );
    });
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await expect(page.locator('#org-list')).toContainText('rtmx-ai');
    await expect(page.locator('#org-list')).toContainText('member');
    await expect(page.getByTestId('org-admin-rtmx-ai')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Admin' })).toHaveCount(0);
  });

  test('owner can share a connection into an org', async ({ page }) => {
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
        }),
      });
    });
    await page.route(/\/orgs$/, async (route) => {
      // /auth/github/orgs also ends with /orgs — do not steal that route
      if (route.request().url().includes('/auth/github')) {
        await route.fallback();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          organizations: [{ id: 'org-1', name: 'Acme', slug: 'acme' }],
        }),
      });
    });
    let shared = false;
    await page.route('**/connections/**/share', async (route) => {
      shared = true;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'c1',
          provider: 'asana',
          status: 'active',
          owner_user_id: 'u1',
          display_label: 'Asana',
          scopes: ['default'],
          shared_org_ids: ['org-1'],
        }),
      });
    });
    await page.route('**/connections', async (route) => {
      if (route.request().url().includes('/share')) {
        await route.fallback();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          connections: [
            {
              id: 'c1',
              provider: 'asana',
              status: 'active',
              owner_user_id: 'u1',
              display_label: 'Asana',
              scopes: ['default'],
              shared_org_ids: shared ? ['org-1'] : [],
            },
          ],
        }),
      });
    });
    await page.route('**/adoption', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ schema_version: 'adoption-v1', entries: [] }),
      });
    });
    await page.route('**/auth/github/orgs', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ orgs: [] }),
      });
    });

    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          user_id: 'u1',
        }),
      );
    });
    await page.goto('/account');

    await selectAccountTab(page, 'connections');
    await expect(page.locator('.share-select')).toBeVisible();
    await page.locator('.share-select').selectOption('org-1');
    await expect(page.locator('#account-message')).toContainText(/shared/i);
  });

  test('SITE-132: multi-org memberships and GitHub affiliate candidates', async ({ page }) => {
    let memberships = [
      { id: 'p1', name: 'OSS Lab', slug: 'oss-lab', visibility: 'public' },
    ];
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
        }),
      });
    });
    await page.route(/\/orgs$/, async (route) => {
      // /auth/github/orgs also ends with /orgs — do not steal that route
      if (route.request().url().includes('/auth/github')) {
        await route.fallback();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ organizations: memberships }),
      });
    });
    await page.route('**/auth/github/orgs/affiliate', async (route) => {
      const body = route.request().postDataJSON() as { login?: string };
      memberships = [
        ...memberships,
        { id: 'p2', name: body.login || 'rtmx-ai', slug: body.login || 'rtmx-ai', visibility: 'public' },
      ];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'p2',
          name: body.login,
          slug: body.login,
          visibility: 'public',
          role: 'member',
          action: 'joined',
        }),
      });
    });
    await page.route('**/connections', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ connections: [] }),
      });
    });
    await page.route('**/adoption', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ schema_version: 'adoption-v1', entries: [] }),
      });
    });
    // Register last so it wins over /orgs$ for /auth/github/orgs
    await page.route('**/auth/github/orgs', async (route) => {
      if (route.request().url().includes('/affiliate')) {
        await route.fallback();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          orgs: [
            { id: 1, login: 'oss-lab', description: 'Already affiliated' },
            { id: 2, login: 'rtmx-ai', description: 'RTMX' },
          ],
        }),
      });
    });

    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          user_id: 'u1',
        }),
      );
      localStorage.removeItem('rtmx.active_org');
    });
    await page.goto('/account');

    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('org-membership-list')).toContainText('oss-lab');

    await expect(page.getByTestId('github-affiliation')).toBeVisible();
    await expect(page.getByTestId('github-org-candidates')).toContainText('rtmx-ai');

    await page.getByTestId('affiliate-gh-rtmx-ai').click();
    await expect(page.locator('#gh-affiliate-message')).toContainText(/Affiliated with rtmx-ai/i);

    await expect(page.getByTestId('org-membership-list')).toContainText('rtmx-ai');
    await expect(page.getByTestId('org-membership-list')).toContainText('oss-lab');

    await page.getByTestId('select-org-oss-lab').click();
    await expect(page.getByTestId('org-membership-list')).toContainText('active');
  });

  async function stubSignedInAccount132(
    page: Page,
    options?: {
      memberships?: Array<{ id: string; name: string; slug: string; visibility: string }>;
      githubOrgs?: Array<{ id: number; login: string; description: string }>;
    },
  ) {
    let memberships = options?.memberships ?? [
      { id: 'p1', name: 'OSS Lab', slug: 'oss-lab', visibility: 'public' },
    ];
    const githubOrgs = options?.githubOrgs ?? [
      { id: 1, login: 'oss-lab', description: 'Already affiliated' },
      { id: 2, login: 'rtmx-ai', description: 'RTMX' },
    ];
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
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
        body: JSON.stringify({ organizations: memberships }),
      });
    });
    await page.route('**/auth/github/orgs/affiliate', async (route) => {
      const body = route.request().postDataJSON() as { login?: string };
      const login = body.login || 'rtmx-ai';
      memberships = [
        ...memberships.filter((org) => org.slug !== login),
        { id: login, name: login, slug: login, visibility: 'public' },
      ];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: login,
          name: login,
          slug: login,
          visibility: 'public',
          role: 'member',
          action: 'joined',
        }),
      });
    });
    await page.route('**/connections', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ connections: [] }),
      });
    });
    await page.route('**/adoption', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ schema_version: 'adoption-v1', entries: [] }),
      });
    });
    await page.route('**/auth/github/orgs', async (route) => {
      if (route.request().url().includes('/affiliate')) {
        await route.fallback();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ orgs: githubOrgs }),
      });
    });
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          user_id: 'u1',
        }),
      );
      localStorage.removeItem('rtmx.active_org');
    });
  }

  test('SITE-132 AC1 GitHub candidates rendered when API returns orgs', async ({
    page,
  }) => {
    await stubSignedInAccount132(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('github-affiliation')).toBeVisible();
    await expect(page.getByTestId('github-org-candidates')).toContainText('rtmx-ai');
    await expect(page.getByTestId('github-org-candidates')).toContainText('oss-lab');
  });

  test('SITE-132 AC2 affiliate with two public orgs without Team Checkout', async ({
    page,
  }) => {
    let checkoutCalled = false;
    await page.route('**/billing/checkout', async (route) => {
      checkoutCalled = true;
      await route.abort();
    });
    await stubSignedInAccount132(page, {
      memberships: [],
      githubOrgs: [
        { id: 1, login: 'oss-lab', description: 'OSS Lab' },
        { id: 2, login: 'rtmx-ai', description: 'RTMX' },
      ],
    });
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await page.getByTestId('affiliate-gh-oss-lab').click();
    await expect(page.locator('#gh-affiliate-message')).toContainText(/Affiliated with oss-lab/i);
    await page.getByTestId('affiliate-gh-rtmx-ai').click();
    await expect(page.locator('#gh-affiliate-message')).toContainText(/Affiliated with rtmx-ai/i);
    await expect(page.getByTestId('org-membership-list')).toContainText('oss-lab');
    await expect(page.getByTestId('org-membership-list')).toContainText('rtmx-ai');
    expect(checkoutCalled).toBe(false);
  });

  test('SITE-132 AC3 membership list shows all orgs and active org is selectable', async ({
    page,
  }) => {
    await stubSignedInAccount132(page, {
      memberships: [
        { id: 'p1', name: 'OSS Lab', slug: 'oss-lab', visibility: 'public' },
        { id: 'p2', name: 'rtmx-ai', slug: 'rtmx-ai', visibility: 'public' },
      ],
    });
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    const list = page.getByTestId('org-membership-list');
    await expect(list).toContainText('oss-lab');
    await expect(list).toContainText('rtmx-ai');
    await expect(list.locator('li', { hasText: 'oss-lab' })).toContainText('active');
    await page.getByTestId('select-org-rtmx-ai').click();
    await expect(list.locator('li', { hasText: 'rtmx-ai' })).toContainText('active');
    await expect(list.locator('.org-active-badge')).toHaveCount(1);
  });

  test('SITE-132 AC4 Individual still refuses private org targets', async ({ page }) => {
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
    await expect(page.getByTestId('individual-public-org').locator('option[value="secret-co"]')).toHaveCount(0);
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

  test('multi org github affiliate (SITE-132)', async ({ page }) => {
    let checkoutCalled = false;
    await page.route('**/billing/checkout', async (route) => {
      checkoutCalled = true;
      await route.abort();
    });
    await stubSignedInAccount132(page, {
      memberships: [],
      githubOrgs: [
        { id: 1, login: 'oss-lab', description: 'OSS Lab' },
        { id: 2, login: 'rtmx-ai', description: 'RTMX' },
      ],
    });
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('github-org-candidates')).toContainText('oss-lab');
    await expect(page.getByTestId('github-org-candidates')).toContainText('rtmx-ai');
    await page.getByTestId('affiliate-gh-oss-lab').click();
    await expect(page.locator('#gh-affiliate-message')).toContainText(/Affiliated with oss-lab/i);
    await page.getByTestId('affiliate-gh-rtmx-ai').click();
    await expect(page.locator('#gh-affiliate-message')).toContainText(/Affiliated with rtmx-ai/i);
    const list = page.getByTestId('org-membership-list');
    await expect(list).toContainText('oss-lab');
    await expect(list).toContainText('rtmx-ai');
    await expect(list.locator('li', { hasText: 'rtmx-ai' })).toContainText('active');
    await page.getByTestId('select-org-oss-lab').click();
    await expect(list.locator('li', { hasText: 'oss-lab' })).toContainText('active');
    expect(checkoutCalled).toBe(false);
  });

  test('SITE-133: adoption recommendations show rtmx-ai/rtmx and Join CTA', async ({ page }) => {
    let memberships: { id: string; name: string; slug: string; visibility: string }[] = [];
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
        }),
      });
    });
    await page.route('**/orgs/rtmx-ai/join', async (route) => {
      memberships = [
        { id: 'p1', name: 'rtmx-ai', slug: 'rtmx-ai', visibility: 'public' },
      ];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'p1',
          name: 'rtmx-ai',
          slug: 'rtmx-ai',
          visibility: 'public',
          role: 'member',
        }),
      });
    });
    await page.route('**/orgs', async (route) => {
      if (route.request().url().includes('/join') || route.request().url().includes('/auth/github')) {
        await route.fallback();
        return;
      }
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ organizations: memberships }),
        });
        return;
      }
      await route.fallback();
    });
    await page.route('**/adoption', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          schema_version: 'adoption-v1',
          entries: [
            {
              external_ref: 'github.com/rtmx-ai/rtmx',
              provider: 'github',
              org_slug: 'rtmx-ai',
              room: 'main',
              visibility: 'public',
              last_seen_at: '2026-10-18T00:00:00Z',
              source: 'seed',
            },
          ],
        }),
      });
    });
    await page.route(/\/auth\/github\/orgs$/, async (route) => {
      if (route.request().url().includes('/affiliate')) {
        await route.fallback();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ orgs: [] }),
      });
    });
    await page.route('**/connections', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ connections: [] }),
      });
    });

    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          user_id: 'u1',
        }),
      );
    });
    await page.goto('/account');

    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('adoption-recommendations')).toBeVisible();
    await expect(page.getByTestId('adoption-list')).toContainText('github.com/rtmx-ai/rtmx');
    await page.getByTestId('adopt-join-rtmx-ai').click();
    await expect(page.locator('#adoption-message')).toContainText(/joined public org rtmx-ai/i);

    await expect(page.getByTestId('org-membership-list')).toContainText('rtmx-ai');
  });

  test('SITE-133 AC1 recommendations panel fetches the adoption registry', async ({ page }) => {
    const { adoptionUrls } = await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('adoption-recommendations')).toBeVisible();
    await expect.poll(() => adoptionUrls.length).toBeGreaterThan(0);
    expect(adoptionUrls[0]).toMatch(/\/adoption/);
  });

  test('SITE-133 AC2 seeded github.com/rtmx-ai/rtmx entry is visible', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('adoption-list')).toContainText('github.com/rtmx-ai/rtmx');
    await expect(page.getByTestId('adoption-list')).toContainText('org rtmx-ai');
  });

  test('SITE-133 AC3 Join CTA affiliates to rtmx-ai public org when not a member', async ({ page }) => {
    let joined = false;
    await stubSignedInAdoption133(page, {
      onJoin: () => {
        joined = true;
      },
    });
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('adopt-join-rtmx-ai')).toBeVisible();
    await page.getByTestId('adopt-join-rtmx-ai').click();
    await expect.poll(() => joined).toBe(true);
    await expect(page.locator('#adoption-message')).toContainText(/joined public org rtmx-ai/i);
    await expect(page.getByTestId('org-membership-list')).toContainText('rtmx-ai');
    await expect(page.getByTestId('adoption-list')).toContainText('member');
  });

  test('SITE-133 AC4 Playwright covers adoption recommendations and Join CTA', async ({ page }) => {
    const { adoptionUrls } = await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('adoption-recommendations')).toBeVisible();
    await expect.poll(() => adoptionUrls.length).toBeGreaterThan(0);
    await expect(page.getByTestId('adoption-list')).toContainText('github.com/rtmx-ai/rtmx');
    await page.getByTestId('adopt-join-rtmx-ai').click();
    await expect(page.locator('#adoption-message')).toContainText(/joined public org rtmx-ai/i);
    await expect(page.getByTestId('org-membership-list')).toContainText('rtmx-ai');
  });

  test('adoption recommendations (SITE-133)', async ({ page }) => {
    const { adoptionUrls } = await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('adoption-recommendations')).toBeVisible();
    await expect.poll(() => adoptionUrls.length).toBeGreaterThan(0);
    expect(adoptionUrls[0]).toMatch(/\/adoption/);
    await expect(page.getByTestId('adoption-list')).toContainText('github.com/rtmx-ai/rtmx');
    await expect(page.getByTestId('adopt-join-rtmx-ai')).toBeVisible();
    await page.getByTestId('adopt-join-rtmx-ai').click();
    await expect(page.locator('#adoption-message')).toContainText(/joined public org rtmx-ai/i);
    await expect(page.getByTestId('org-membership-list')).toContainText('rtmx-ai');
  });

  test('SITE-142 AC1 provenance help states Sync org is not necessarily a GitHub org', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    const provenance = page.getByTestId('org-provenance-help');
    await expect(provenance).toBeVisible();
    await expect(provenance).toContainText(/not necessarily a GitHub/i);
  });

  test('SITE-142 AC2 Join path labeled without requiring GitHub', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    const provenance = page.getByTestId('org-provenance-help');
    await expect(provenance).toContainText(/Join/i);
    await expect(provenance).toContainText(/no forge membership proof/i);
    await expect(page.getByTestId('adoption-recommendations')).toContainText(
      /Join does not require linking GitHub/i,
    );
  });

  test('SITE-142 AC3 Prove with GitHub labeled as membership verification', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    const provenance = page.getByTestId('org-provenance-help');
    await expect(provenance).toContainText(/Prove with GitHub/i);
    await expect(provenance).toContainText(/verifies GitHub organization\s+membership/i);
    await expect(page.getByTestId('github-affiliation')).toContainText(/Prove with GitHub/i);
  });

  test('SITE-142 AC4 E2E asserts both provenance phrases', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    const provenance = page.getByTestId('org-provenance-help');
    await expect(provenance).toContainText(/not necessarily a GitHub/i);
    await expect(provenance).toContainText(/no forge membership proof/i);
    await expect(provenance).toContainText(/Prove with GitHub verifies GitHub organization\s+membership/i);
  });

  test('membership provenance copy (SITE-142)', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    const provenance = page.getByTestId('org-provenance-help');
    await expect(provenance).toBeVisible();
    await expect(provenance).toContainText(/not necessarily a GitHub/i);
    await expect(provenance).toContainText(/no forge membership proof/i);
    await expect(page.getByTestId('adoption-recommendations')).toContainText(
      /Join does not require linking GitHub/i,
    );
    await expect(provenance).toContainText(/Prove with GitHub verifies GitHub organization\s+membership/i);
  });

  test('SITE-143 AC1 tab strip is Profile, Organizations, Connections, and Billing', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await expect(page.locator('.account-tab[data-tab="profile"]')).toBeVisible();
    await expect(page.locator('.account-tab[data-tab="organizations"]')).toBeVisible();
    await expect(page.locator('.account-tab[data-tab="connections"]')).toBeVisible();
    await expect(page.getByTestId('account-billing-link')).toBeVisible();
    await expect(page.getByTestId('account-billing-link')).toHaveAttribute('href', '/billing/manage');
  });

  test('SITE-143 AC2 no top-level adoption or GitHub tabs', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await expect(page.locator('.account-tab[data-tab="adoption"]')).toHaveCount(0);
    await expect(page.locator('.account-tab[data-tab="github"]')).toHaveCount(0);
    await expect(page.locator('[data-tab="adoption"]')).toHaveCount(0);
    await expect(page.locator('[data-tab="github"]')).toHaveCount(0);
  });

  test('SITE-143 AC3 Organizations sections are Your orgs then Join then Prove with GitHub', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    const headings = page.locator('#panel-organizations .account-subsection-title');
    await expect(headings).toHaveText(['Your Sync orgs', 'Join a public Sync org', 'Prove with GitHub']);
  });

  test('SITE-143 AC4 Join CTA works without linking GitHub', async ({ page }) => {
    let joined = false;
    await stubSignedInAdoption133(page, {
      onJoin: () => {
        joined = true;
      },
    });
    await page.goto('/account');
    await selectAccountTab(page, 'organizations');
    await expect(page.getByTestId('account-identity')).toContainText(/GitHub not linked/i);
    await page.getByTestId('adopt-join-rtmx-ai').click();
    await expect.poll(() => joined).toBe(true);
    await expect(page).toHaveURL(/\/account/);
    await expect(page.locator('#adoption-message')).toContainText(/joined public org rtmx-ai/i);
    await expect(page.getByTestId('org-membership-list')).toContainText('rtmx-ai');
  });

  test('SITE-143 AC5 Playwright covers Organizations IA and Join without GitHub', async ({ page }) => {
    let joined = false;
    await stubSignedInAdoption133(page, {
      onJoin: () => {
        joined = true;
      },
    });
    await page.goto('/account');
    await expect(page.locator('.account-tab[data-tab="organizations"]')).toBeVisible();
    await expect(page.locator('.account-tab[data-tab="adoption"]')).toHaveCount(0);
    await expect(page.locator('.account-tab[data-tab="github"]')).toHaveCount(0);
    await selectAccountTab(page, 'organizations');
    const headings = page.locator('#panel-organizations .account-subsection-title');
    await expect(headings).toHaveText(['Your Sync orgs', 'Join a public Sync org', 'Prove with GitHub']);
    await expect(page.getByTestId('account-identity')).toContainText(/GitHub not linked/i);
    await page.getByTestId('adopt-join-rtmx-ai').click();
    await expect.poll(() => joined).toBe(true);
    await expect(page.locator('#adoption-message')).toContainText(/joined public org rtmx-ai/i);
  });

  test('unified Organizations Join-first (SITE-143)', async ({ page }) => {
    let joined = false;
    await stubSignedInAdoption133(page, {
      onJoin: () => {
        joined = true;
      },
    });
    await page.goto('/account');
    await expect(page.locator('.account-tab[data-tab="profile"]')).toBeVisible();
    await expect(page.locator('.account-tab[data-tab="organizations"]')).toBeVisible();
    await expect(page.locator('.account-tab[data-tab="connections"]')).toBeVisible();
    await expect(page.getByTestId('account-billing-link')).toBeVisible();
    await expect(page.locator('.account-tab[data-tab="adoption"]')).toHaveCount(0);
    await expect(page.locator('.account-tab[data-tab="github"]')).toHaveCount(0);
    await selectAccountTab(page, 'organizations');
    const headings = page.locator('#panel-organizations .account-subsection-title');
    await expect(headings).toHaveText(['Your Sync orgs', 'Join a public Sync org', 'Prove with GitHub']);
    await expect(page.getByTestId('account-identity')).toContainText(/GitHub not linked/i);
    await page.getByTestId('adopt-join-rtmx-ai').click();
    await expect.poll(() => joined).toBe(true);
    await expect(page).toHaveURL(/\/account/);
    await expect(page.locator('#adoption-message')).toContainText(/joined public org rtmx-ai/i);
  });

  test('SITE-144 AC1 Connections intro describes vaulted project-tool OAuth', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'connections');
    const help = page.getByTestId('connections-vault-help');
    await expect(help).toBeVisible();
    await expect(help).toContainText(/Vaulted project-tool/i);
    await expect(help).toContainText(/Asana/i);
  });

  test('SITE-144 AC2 Connections copy distinguishes Organizations forge prove', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'connections');
    const help = page.getByTestId('connections-vault-help');
    await expect(help).toContainText(/not forge/i);
    await expect(help).toContainText(/Organizations/i);
    await expect(help).toContainText(/Prove with GitHub/i);
  });

  test('SITE-144 AC3 Asana-only Connect CTAs are superseded by later providers', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'connections');
    await expect(page.getByTestId('connect-asana')).toBeVisible();
    await expect(page.getByTestId('connect-jira')).toBeVisible();
    await expect(page.getByTestId('connect-monday')).toBeVisible();
    await expect(page.getByTestId('connect-gitlab')).toBeVisible();
    await expect(page.getByTestId('connect-github')).toBeVisible();
  });

  test('SITE-144 AC4 Playwright covers vault copy and current provider CTAs', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'connections');
    const help = page.getByTestId('connections-vault-help');
    await expect(help).toContainText(/Vaulted project-tool/i);
    await expect(help).toContainText(/not forge/i);
    await expect(help).toContainText(/Prove with GitHub/i);
    await expect(page.getByTestId('connect-asana')).toBeVisible();
    await expect(page.getByTestId('connect-jira')).toBeVisible();
    await expect(page.getByTestId('connect-monday')).toBeVisible();
    await expect(page.getByTestId('connect-gitlab')).toBeVisible();
    await expect(page.getByTestId('connect-github')).toBeVisible();
  });

  test('Connections vault-only copy (SITE-144)', async ({ page }) => {
    await stubSignedInAdoption133(page);
    await page.goto('/account');
    await selectAccountTab(page, 'connections');
    const help = page.getByTestId('connections-vault-help');
    await expect(help).toContainText(/Vaulted project-tool/i);
    await expect(help).toContainText(/Asana/i);
    await expect(help).toContainText(/not forge/i);
    await expect(help).toContainText(/Prove with GitHub/i);
    await expect(page.getByTestId('connect-asana')).toBeVisible();
    await expect(page.getByTestId('connect-jira')).toBeVisible();
    await expect(page.getByTestId('connect-monday')).toBeVisible();
    await expect(page.getByTestId('connect-gitlab')).toBeVisible();
    await expect(page.getByTestId('connect-github')).toBeVisible();
  });

  test('SITE-142/143: Join-first Organizations IA and provenance copy', async ({ page }) => {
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
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
          github_linked: false,
        }),
      });
    });
    await page.route('**/adoption', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          schema_version: 'adoption-v1',
          entries: [
            {
              external_ref: 'github.com/rtmx-ai/rtmx',
              provider: 'github',
              org_slug: 'rtmx-ai',
              room: 'main',
              visibility: 'public',
              last_seen_at: '2026-10-18T00:00:00Z',
              source: 'seed',
            },
          ],
        }),
      });
    });
    await page.route('**/auth/github/orgs', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ detail: 'GitHub not linked' }),
      });
    });
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
        }),
      );
    });
    await page.goto('/account');

    await expect(page.locator('.account-tab[data-tab="adoption"]')).toHaveCount(0);
    await expect(page.locator('.account-tab[data-tab="github"]')).toHaveCount(0);
    await expect(page.locator('.account-tab[data-tab="organizations"]')).toBeVisible();
    await expect(page.locator('.account-tab[data-tab="connections"]')).toBeVisible();

    await selectAccountTab(page, 'organizations');
    const provenance = page.getByTestId('org-provenance-help');
    await expect(provenance).toContainText(/not necessarily a GitHub/i);
    await expect(provenance).toContainText(/Prove with GitHub/i);
    await expect(page.getByTestId('adoption-recommendations')).toBeVisible();
    await expect(page.getByTestId('adopt-join-rtmx-ai')).toBeVisible();
    await expect(page.getByTestId('link-github')).toBeVisible();
    // Legacy ?tab=github aliases into Organizations
    await page.goto('/account?tab=github');
    await expect(page.locator('#panel-organizations')).toBeVisible();
  });

  test('SITE-144: Connections vault copy without forge adapter CTAs', async ({ page }) => {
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
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
        }),
      });
    });
    await page.route('**/adoption', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ schema_version: 'adoption-v1', entries: [] }),
      });
    });
    await page.route('**/auth/github/orgs', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ orgs: [] }),
      });
    });
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
        }),
      );
    });
    await page.goto('/account');
    await selectAccountTab(page, 'connections');
    const help = page.getByTestId('connections-vault-help');
    await expect(help).toContainText(/Vaulted project-tool/i);
    await expect(help).toContainText(/Asana/i);
    await expect(page.getByTestId('connect-asana')).toBeVisible();
    await expect(page.getByTestId('connect-jira')).toBeVisible();
    await expect(page.getByTestId('connect-monday')).toBeVisible();
    await expect(page.getByTestId('connect-gitlab')).toBeVisible();
    await expect(page.getByTestId('connect-github')).toBeVisible();
    await expect(page.getByRole('button', { name: /Connect GitHub Issues/i })).toBeVisible();
    await expect(help).toContainText(/Jira/i);
    await expect(help).toContainText(/Monday/i);
    await expect(help).toContainText(/GitLab/i);
    await expect(help).toContainText(/GitHub Issues/i);
    // SITE-158 / MONO-046d: vault-backed sync discoverability
    await expect(help).toContainText(/rtmx sync --service github/i);
    await expect(help).toContainText(/GITHUB_TOKEN/i);
    // MONO-049d: shared-org admin discoverability
    await expect(help).toContainText(/org owner\/admin/i);
    await expect(help).toContainText(/shared/i);
  });

  test('Connect Monday CTA is on Connections (SITE-155)', async ({ page }) => {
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
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
        }),
      });
    });
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
        }),
      );
    });
    await page.route('**/connections/monday/start', async (route) => {
      await route.fulfill({ status: 503, body: 'OAuth provider not configured' });
    });
    await page.route('**/connections/monday/callback', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ provider: 'monday', status: 'connected' }),
      });
    });
    await page.goto('/account');
    await selectAccountTab(page, 'connections');
    const help = page.getByTestId('connections-vault-help');
    await expect(help).toContainText(/Monday/i);
    await expect(help).not.toContainText(/Monday is not a Connections provider/i);
    await expect(help).not.toContainText(/GitLab\/GitHub Issues still deferred/i);
    await expect(page.getByTestId('connect-monday')).toBeVisible();
    await expect(page.getByRole('button', { name: /Connect Monday/i })).toBeVisible();

    await page.getByTestId('connect-monday').click();
    await expect(page.locator('#account-message')).toContainText(
      /Monday OAuth is not configured on the sync host yet \(set RTMX_MONDAY_CLIENT_ID\)/i,
    );

    await page.evaluate(() => {
      sessionStorage.setItem('rtmx.connection.provider', 'monday');
    });
    await page.goto('/account?code=monday-code&state=monday-state');
    await expect(page.locator('#account-message')).toContainText(/Monday connected/i);
  });

  test('Connect GitLab CTA is on Connections (SITE-156)', async ({ page }) => {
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
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
        }),
      });
    });
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
        }),
      );
    });
    await page.route('**/connections/gitlab/start', async (route) => {
      await route.fulfill({ status: 503, body: 'OAuth provider not configured' });
    });
    await page.route('**/connections/gitlab/callback', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ provider: 'gitlab', status: 'connected' }),
      });
    });
    await page.goto('/account');
    await selectAccountTab(page, 'connections');
    const help = page.getByTestId('connections-vault-help');
    await expect(help).toContainText(/GitLab/i);
    await expect(help).not.toContainText(/GitLab is not a Connections provider/i);
    await expect(page.getByTestId('connect-gitlab')).toBeVisible();
    await expect(page.getByRole('button', { name: /Connect GitLab/i })).toBeVisible();

    await page.getByTestId('connect-gitlab').click();
    await expect(page.locator('#account-message')).toContainText(
      /GitLab OAuth is not configured on the sync host yet \(set RTMX_GITLAB_CLIENT_ID\)/i,
    );

    await page.evaluate(() => {
      sessionStorage.setItem('rtmx.connection.provider', 'gitlab');
    });
    await page.goto('/account?code=gitlab-code&state=gitlab-state');
    await expect(page.locator('#account-message')).toContainText(/GitLab connected/i);
  });

  test('Connect GitHub Issues CTA is on Connections (SITE-157)', async ({ page }) => {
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
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'u1',
          email: 'buyer@example.com',
          display_name: 'Buyer',
          tier: 'free',
        }),
      });
    });
    await page.addInitScript(() => {
      sessionStorage.setItem(
        'rtmx.session',
        JSON.stringify({
          token: 'test-session',
          email: 'buyer@example.com',
          display_name: 'Buyer',
        }),
      );
    });
    await page.route('**/connections/github/start', async (route) => {
      await route.fulfill({ status: 503, body: 'OAuth provider not configured' });
    });
    await page.route('**/connections/github/callback', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ provider: 'github', status: 'connected' }),
      });
    });
    await page.goto('/account');
    await selectAccountTab(page, 'connections');
    const help = page.getByTestId('connections-vault-help');
    await expect(help).toContainText(/GitHub Issues/i);
    await expect(help).not.toContainText(/GitHub Issues is not a Connections provider/i);
    await expect(page.getByTestId('connect-github')).toBeVisible();
    await expect(page.getByRole('button', { name: /Connect GitHub Issues/i })).toBeVisible();

    await page.getByTestId('connect-github').click();
    await expect(page.locator('#account-message')).toContainText(
      /GitHub Issues OAuth is not configured on the sync host yet \(set RTMX_GITHUB_ISSUES_CLIENT_ID\)/i,
    );

    await page.evaluate(() => {
      sessionStorage.setItem('rtmx.connection.provider', 'github');
    });
    await page.goto('/account?code=github-code&state=github-state');
    await expect(page.locator('#account-message')).toContainText(/GitHub Issues connected/i);
  });
});

async function openSignedInAccount(page: Page) {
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
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'u1',
        email: 'buyer@example.com',
        display_name: 'Buyer',
        tier: 'free',
      }),
    });
  });
  await page.route('**/adoption', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ schema_version: 'adoption-v1', entries: [] }),
    });
  });
  await page.route('**/auth/github/orgs', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ orgs: [] }),
    });
  });
  await page.addInitScript(() => {
    sessionStorage.setItem(
      'rtmx.session',
      JSON.stringify({
        token: 'test-session',
        email: 'buyer@example.com',
        display_name: 'Buyer',
      }),
    );
  });
  await page.goto('/account');
  await expect(page.locator('#account-display-name')).toHaveText('Buyer');
}

test('Connections help says GitHub sync can use the vault (SITE-158)', async ({
  page,
}) => {
  await openSignedInAccount(page);
  await selectAccountTab(page, 'connections');
  const help = page.getByTestId('connections-vault-help');
  await expect(help).toContainText(/Connect GitHub Issues/i);
  await expect(help).toContainText(/rtmx sync --service github/i);
  await expect(help).toContainText(/vault/i);
  await expect(help).toContainText(/GITHUB_TOKEN/i);
});

test('Prove with GitHub stays org affiliation apart from Connections (SITE-158)', async ({
  page,
}) => {
  await openSignedInAccount(page);
  await selectAccountTab(page, 'connections');
  const help = page.getByTestId('connections-vault-help');
  await expect(help).toContainText(/not forge\s+affiliation/i);
  await expect(help).toContainText(/Prove with GitHub/i);
  await expect(page.getByTestId('connect-github')).toHaveText(/Connect GitHub Issues/i);

  await selectAccountTab(page, 'organizations');
  await expect(page.getByTestId('org-provenance-help')).toContainText(/Prove with GitHub/i);
  await expect(page.getByTestId('github-affiliation')).toBeVisible();
  await expect(page.getByTestId('connect-github')).toBeHidden();
});

test('connections vault sync copy (SITE-158)', async ({ page }) => {
  await openSignedInAccount(page);
  await selectAccountTab(page, 'connections');
  const help = page.getByTestId('connections-vault-help');
  await expect(help).toContainText(/rtmx sync --service github/i);
  await expect(help).toContainText(/GITHUB_TOKEN/i);
  await expect(help).toContainText(/not forge\s+affiliation/i);
  await expect(help).toContainText(/Prove with GitHub/i);
  await selectAccountTab(page, 'organizations');
  await expect(page.getByTestId('github-affiliation')).toBeVisible();
});
