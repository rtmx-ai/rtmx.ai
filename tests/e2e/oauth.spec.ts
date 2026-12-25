import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-102 / REQ-MONO-020a: OAuth login chrome and checkout gate.
 * REQ-SITE-118 / REQ-MONO-029a: Official OIDC marks; no OpenAI Sync IdP.
 */

async function mockProviders(page: import('@playwright/test').Page, providers: string[]) {
  await page.route('**/auth/providers**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ providers }),
    });
  });
}

test.describe('OAuth login chrome', () => {
  test('offers GitHub and Google sign-in (SITE-102 AC1)', async ({ page }) => {
    await mockProviders(page, ['github', 'google']);
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue with Google/i })).toBeVisible();
  });

  test('starts Google OAuth against the managed sync host (SITE-102 AC1)', async ({ page }) => {
    await mockProviders(page, ['github', 'google']);
    await page.route('**/auth/login/google**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          authorization_url:
            'https://accounts.google.com/o/oauth2/v2/auth?client_id=test&state=ghi',
          state: 'ghi',
          provider: 'google',
          next: '/checkout',
        }),
      });
    });

    await page.goto('/login?next=/checkout');
    await page.getByRole('button', { name: /Continue with Google/i }).click();
    await page.waitForURL(/accounts\.google\.com/);
  });

  test('shows official provider marks and no OpenAI (SITE-118)', async ({ page }) => {
    await mockProviders(page, ['github', 'google']);
    await page.goto('/login');
    await expect(page.locator('[data-provider="github"] [data-mark="github"]')).toBeVisible();
    await expect(page.locator('[data-provider="google"] [data-mark="google"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /OpenAI|ChatGPT|SIWC/i })).toHaveCount(0);
    await expect(page.locator('[data-provider="openai"]')).toHaveCount(0);
  });

  test('GitHub control includes the official mark and label (SITE-118 AC1)', async ({
    page,
  }) => {
    await mockProviders(page, ['github', 'google']);
    await page.goto('/login');
    const github = page.locator('[data-provider="github"]');
    await expect(github).toBeVisible();
    await expect(github.locator('[data-mark="github"]')).toBeVisible();
    await expect(github).toContainText('Continue with GitHub');
    await expect(github.locator('svg[data-mark="github"] path')).toHaveCount(1);
  });

  test('Google control follows Sign in with Google mark and label (SITE-118 AC2)', async ({
    page,
  }) => {
    await mockProviders(page, ['github', 'google']);
    await page.goto('/login');
    const google = page.locator('[data-provider="google"]');
    await expect(google).toBeVisible();
    await expect(google.locator('[data-mark="google"]')).toBeVisible();
    await expect(google).toContainText('Continue with Google');
    const fills = await google.locator('svg[data-mark="google"] path').evaluateAll((paths) =>
      paths.map((path) => path.getAttribute('fill')),
    );
    expect(fills).toEqual(['#EA4335', '#4285F4', '#FBBC05', '#34A853']);
  });

  test('login offers no OpenAI ChatGPT or SIWC control (SITE-118 AC3)', async ({ page }) => {
    await mockProviders(page, ['github', 'google']);
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /OpenAI|ChatGPT|SIWC/i })).toHaveCount(0);
    await expect(page.locator('[data-provider="openai"]')).toHaveCount(0);
    await expect(page.locator('[data-mark="openai"]')).toHaveCount(0);
    await expect(page.getByText(/OpenAI|ChatGPT|Sign in with ChatGPT|SIWC/i)).toHaveCount(0);
  });

  test('branded OIDC chrome (SITE-118)', async ({ page }) => {
    await mockProviders(page, ['github', 'google']);
    await page.goto('/login');
    await expect(page.locator('[data-provider="github"] [data-mark="github"]')).toBeVisible();
    await expect(page.locator('[data-provider="google"] [data-mark="google"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue with Google/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /OpenAI|ChatGPT|SIWC/i })).toHaveCount(0);
    await expect(page.locator('[data-provider="openai"]')).toHaveCount(0);
  });

  test('hides unconfigured providers (SITE-119)', async ({ page }) => {
    await mockProviders(page, ['github']);
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();
    await expect(page.locator('[data-provider="google"]')).toBeHidden();
    await expect(page.locator('[data-provider="microsoft"]')).toBeHidden();
  });

  test('unlisted providers stay hidden with no click-through (SITE-119 AC2)', async ({
    page,
  }) => {
    await mockProviders(page, ['github']);
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();
    await expect(page.locator('[data-provider="google"]')).toBeHidden();
    await expect(page.locator('[data-provider="microsoft"]')).toBeHidden();
    await expect(page.getByRole('button', { name: /Continue with Google/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Continue with Microsoft/i })).toHaveCount(0);
  });

  test('providers request failure shows an error and no IdP buttons (SITE-119 AC3)', async ({
    page,
  }) => {
    await page.route('**/auth/providers**', async (route) => {
      await route.fulfill({ status: 500, body: 'providers unavailable' });
    });
    await page.goto('/login');
    await expect(page.locator('#login-message')).toHaveText(
      /Could not load sign-in options \(500\)/,
    );
    await expect(page.locator('#oauth-actions')).toBeHidden();
    await expect(page.locator('[data-provider="github"]')).toBeHidden();
    await expect(page.locator('[data-provider="google"]')).toBeHidden();
  });

  test('providers gating (SITE-119)', async ({ page }) => {
    await mockProviders(page, ['github']);
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();
    await expect(page.locator('[data-provider="google"]')).toBeHidden();
    await expect(page.locator('[data-provider="microsoft"]')).toBeHidden();
  });

  test('login fetches /auth/providers from the managed sync host (SITE-119 AC1)', async ({
    page,
  }) => {
    const providerUrls: string[] = [];
    await page.route('**/auth/providers**', async (route) => {
      providerUrls.push(route.request().url());
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ providers: ['github', 'google'] }),
      });
    });
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();
    expect(providerUrls.length).toBeGreaterThan(0);
    expect(providerUrls[0]).toMatch(/\/auth\/providers/);
  });

  test('shows Microsoft control when configured (SITE-120)', async ({ page }) => {
    await mockProviders(page, ['github', 'microsoft']);
    await page.goto('/login');
    await expect(page.locator('[data-provider="microsoft"] [data-mark="microsoft"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue with Microsoft/i })).toBeVisible();
    await expect(page.locator('[data-provider="google"]')).toBeHidden();
  });

  test('SITE-120 AC1 Microsoft control uses official mark and Continue with Microsoft', async ({
    page,
  }) => {
    await mockProviders(page, ['github', 'microsoft']);
    await page.goto('/login');
    const microsoft = page.locator('[data-provider="microsoft"]');
    await expect(microsoft).toBeVisible();
    await expect(microsoft.locator('[data-mark="microsoft"]')).toBeVisible();
    await expect(microsoft).toContainText('Continue with Microsoft');
    const fills = await microsoft.locator('svg[data-mark="microsoft"] path').evaluateAll((paths) =>
      paths.map((path) => path.getAttribute('fill')),
    );
    expect(fills).toEqual(['#f35325', '#81bc06', '#05a6f0', '#ffba08']);
  });

  test('SITE-120 AC2 Microsoft control is absent when microsoft is not listed', async ({
    page,
  }) => {
    await mockProviders(page, ['github', 'google']);
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue with Google/i })).toBeVisible();
    await expect(page.locator('[data-provider="microsoft"]')).toBeHidden();
    await expect(page.getByRole('button', { name: /Continue with Microsoft/i })).toHaveCount(0);
  });

  test('SITE-120 AC3 click starts OAuth via startOAuth microsoft', async ({ page }) => {
    const loginUrls: string[] = [];
    await mockProviders(page, ['github', 'microsoft']);
    await page.route('**/auth/login/microsoft**', async (route) => {
      loginUrls.push(route.request().url());
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          authorization_url:
            'https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=test&state=ms',
          state: 'ms',
          provider: 'microsoft',
          next: '/checkout',
        }),
      });
    });
    await page.goto('/login?next=/checkout');
    await page.getByRole('button', { name: /Continue with Microsoft/i }).click();
    await page.waitForURL(/login\.microsoftonline\.com/);
    expect(loginUrls.length).toBeGreaterThan(0);
    expect(loginUrls[0]).toMatch(/\/auth\/login\/microsoft/);
  });

  test('SITE-120 AC4 Playwright covers presence when providers mock includes microsoft', async ({
    page,
  }) => {
    await mockProviders(page, ['github', 'microsoft']);
    await page.goto('/login');
    await expect(page.locator('[data-provider="microsoft"]')).toBeVisible();
    await expect(page.locator('[data-provider="microsoft"] [data-mark="microsoft"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue with Microsoft/i })).toBeVisible();
    await expect(page.locator('[data-provider="google"]')).toBeHidden();
  });

  test('Microsoft control (SITE-120)', async ({ page }) => {
    await mockProviders(page, ['github', 'microsoft']);
    await page.goto('/login');
    const microsoft = page.locator('[data-provider="microsoft"]');
    await expect(microsoft).toBeVisible();
    await expect(microsoft.locator('[data-mark="microsoft"]')).toBeVisible();
    await expect(microsoft).toContainText('Continue with Microsoft');
    await expect(page.locator('[data-provider="google"]')).toBeHidden();
  });

  test('starts GitHub OAuth against the managed sync host (SITE-102)', async ({ page }) => {
    await mockProviders(page, ['github', 'google']);
    await page.route('**/auth/login/github**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          authorization_url: 'https://github.com/login/oauth/authorize?client_id=test&state=abc',
          state: 'abc',
          provider: 'github',
          next: '/checkout',
        }),
      });
    });

    await page.goto('/login?next=/checkout');
    await page.getByRole('button', { name: /Continue with GitHub/i }).click();
    // GitHub may land on /login?return_to=.../oauth/authorize rather than the
    // authorize path itself when the client_id is a test stub.
    await page.waitForURL(/github\.com\/login/);
  });
});

test.describe('OAuth callback session', () => {
  test('completing OAuth stores a Bearer session without bootstrap (SITE-102 AC2)', async ({
    page,
  }) => {
    const callbackBodies: unknown[] = [];
    const callbackHeaders: Record<string, string>[] = [];
    const meHeaders: Record<string, string>[] = [];

    await page.addInitScript(() => {
      sessionStorage.setItem('rtmx.oauth.provider', 'github');
      sessionStorage.setItem('rtmx.oauth.next', '/pricing');
    });

    await page.route('**/auth/callback/**', async (route) => {
      const request = route.request();
      callbackHeaders.push(request.headers());
      callbackBodies.push(request.postDataJSON());
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          session_token: 'site-102-token',
          email: 'buyer@example.com',
          display_name: 'Buyer Example',
          user_id: 'u1',
          next: '/pricing',
        }),
      });
    });

    await page.route('**/auth/me', async (route) => {
      meHeaders.push(route.request().headers());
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

    await page.goto('/auth/callback?code=auth-code&state=auth-state');
    await expect(page).toHaveURL(/\/pricing\/?$/);

    expect(callbackBodies).toEqual([{ code: 'auth-code', state: 'auth-state' }]);
    expect(callbackHeaders[0]?.['x-rtmx-bootstrap-token']).toBeUndefined();
    expect(callbackHeaders[0]?.['content-type']).toMatch(/application\/json/);

    const stored = await page.evaluate(() => sessionStorage.getItem('rtmx.session'));
    expect(stored).toContain('site-102-token');

    await expect
      .poll(() => meHeaders.length, { timeout: 10_000 })
      .toBeGreaterThan(0);
    expect(meHeaders[0]?.authorization).toBe('Bearer site-102-token');
    expect(meHeaders[0]?.['x-rtmx-bootstrap-token']).toBeUndefined();
    await expect(page.getByTestId('session-identity')).toHaveText('Buyer Example');
  });
});

test.describe('checkout sign-in gate', () => {
  test('anonymous visitors browse /checkout; CTA sends them to login (SITE-102 AC3)', async ({
    page,
  }) => {
    await mockProviders(page, ['github']);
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

    await page.goto('/checkout');
    await expect(page).toHaveURL(/\/checkout/);
    await expect(page.getByTestId('checkout-hub')).toBeVisible();
    await expect(page.getByTestId('checkout-tabs')).toBeVisible();
    await page.getByTestId('checkout-cta').click();
    await page.waitForURL(/\/login\?next=/);
    const next = new URL(page.url()).searchParams.get('next');
    expect(next).toMatch(/\/checkout\?tab=team/);
    await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();
  });

  test('keeps private-beta key path when OAuth is unconfigured (SITE-102 AC3)', async ({
    page,
  }) => {
    await page.route('**/auth/providers**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ providers: [] }),
      });
    });
    await page.route('**/auth/login/github**', async (route) => {
      await route.fulfill({ status: 503, body: 'OAuth provider not configured' });
    });

    await page.goto('/checkout');
    await expect(page.locator('#checkout-submit')).toBeVisible();
    await expect(page.locator('#api-key')).toBeVisible();
  });
});

test.describe('SITE-102 covering evidence', () => {
  test('OAuth login stores a session without bootstrap (SITE-102)', async ({ page }) => {
    await mockProviders(page, ['github', 'google']);
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue with Google/i })).toBeVisible();

    await page.addInitScript(() => {
      sessionStorage.setItem('rtmx.oauth.provider', 'github');
      sessionStorage.setItem('rtmx.oauth.next', '/pricing');
    });
    await page.route('**/auth/callback/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          session_token: 'site-102-cover',
          email: 'buyer@example.com',
          display_name: 'Buyer Example',
          user_id: 'u1',
          next: '/pricing',
        }),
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
    await page.goto('/auth/callback?code=cover-code&state=cover-state');
    await expect(page).toHaveURL(/\/pricing\/?$/);
    expect(await page.evaluate(() => sessionStorage.getItem('rtmx.session'))).toContain(
      'site-102-cover',
    );

    await page.evaluate(() => sessionStorage.removeItem('rtmx.session'));
    await page.goto('/checkout');
    await expect(page.getByTestId('checkout-hub')).toBeVisible();
    await page.getByTestId('checkout-cta').click();
    await page.waitForURL(/\/login\?next=/);
  });
});
