import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-121 / REQ-MONO-030a — Marketing must not contradict Terms AS IS.
 */
test.describe('Pricing claims align with Terms (SITE-121)', () => {
  test('Team tier does not claim default E2E or self-serve 99.9% SLA', async ({
    page,
  }) => {
    await page.goto('/pricing');
    const body = await page.locator('[data-testid="pricing-page"]').innerText();
    const enterpriseAt = body.indexOf('Enterprise');
    expect(enterpriseAt).toBeGreaterThan(0);
    const teamBlock = body.slice(0, enterpriseAt);
    expect(teamBlock).not.toMatch(/End-to-end encryption/i);
    expect(body).not.toMatch(/server only sees ciphertext/i);
    expect(body).not.toMatch(/99\.9%\s*SLA guarantee/i);
    expect(body).toMatch(/TLS in transit/i);
    expect(body).toMatch(/Custom availability terms via MSA/i);
    expect(body).toMatch(/Optional client-side end-to-end encryption/i);
  });

  test('SITE-121 AC1 Team features omit bare End-to-end encryption', async ({
    page,
  }) => {
    await page.goto('/pricing');
    const teamCard = page.locator('.pricing-card.popular', { hasText: 'Team' }).first();
    await expect(teamCard).toContainText(/TLS in transit/i);
    await expect(teamCard).toContainText(/org-isolated rooms/i);
    await expect(teamCard).not.toContainText(/End-to-end encryption/i);
    await expect(teamCard.locator('.feature-list')).not.toContainText(/E2E/i);
  });

  test('SITE-121 AC2 FAQ does not claim the server only sees ciphertext', async ({
    page,
  }) => {
    await page.goto('/pricing');
    const faq = page.locator('.faq-item', { hasText: 'How is my data secured?' });
    await expect(faq).toContainText(/TLS/i);
    await expect(faq).not.toContainText(/server only sees ciphertext/i);
    await expect(page.locator('[data-testid="pricing-page"]')).not.toContainText(
      /server only sees ciphertext/i,
    );
  });

  test('SITE-121 AC3 99.9% SLA is not a Team self-serve entitlement', async ({
    page,
  }) => {
    await page.goto('/pricing');
    const teamCard = page.locator('.pricing-card.popular', { hasText: 'Team' }).first();
    await expect(teamCard).not.toContainText(/99\.9%/);
    await expect(teamCard).not.toContainText(/SLA guarantee/i);
    const enterprise = page.locator('.pricing-card', { hasText: 'Enterprise' }).first();
    await expect(enterprise).toContainText(/Custom availability terms via MSA/i);
    await expect(enterprise.locator('.cta-button')).toHaveAttribute(
      'href',
      '/contact?intent=enterprise',
    );
    await expect(page.locator('[data-testid="pricing-page"]')).not.toContainText(
      /99\.9%\s*SLA guarantee/i,
    );
  });

  test('SITE-121 AC4 optional E2E is customer-controlled not the managed default', async ({
    page,
  }) => {
    await page.goto('/pricing');
    const faq = page.locator('.faq-item', { hasText: 'How is my data secured?' });
    await expect(faq).toContainText(/Optional client-side end-to-end encryption/i);
    await expect(faq).toContainText(/not the managed default/i);
    await expect(faq).toContainText(/when you enable it/i);
    const teamCard = page.locator('.pricing-card.popular', { hasText: 'Team' }).first();
    await expect(teamCard).not.toContainText(/end-to-end encryption/i);
  });

  test('pricing claims align with Terms (SITE-121)', async ({ page }) => {
    await page.goto('/pricing');
    const teamCard = page.locator('.pricing-card.popular', { hasText: 'Team' }).first();
    await expect(teamCard).not.toContainText(/End-to-end encryption/i);
    const body = await page.locator('[data-testid="pricing-page"]').innerText();
    expect(body).not.toMatch(/server only sees ciphertext/i);
    expect(body).not.toMatch(/99\.9%\s*SLA guarantee/i);
    expect(body).toMatch(/TLS in transit/i);
    expect(body).toMatch(/Custom availability terms via MSA/i);
    expect(body).toMatch(/Optional client-side end-to-end encryption/i);
    expect(body).toMatch(/not the managed default/i);
    const enterprise = page.locator('.pricing-card', { hasText: 'Enterprise' }).first();
    await expect(enterprise.locator('.cta-button')).toHaveAttribute(
      'href',
      '/contact?intent=enterprise',
    );
  });

  test('SITE-121 AC6 draft security and enterprise pages stay unpublished', async ({
    page,
  }) => {
    const securityDraft = await page.goto('/_security');
    expect(securityDraft?.status()).toBe(404);
    const enterpriseDraft = await page.goto('/_enterprise');
    expect(enterpriseDraft?.status()).toBe(404);

    await page.goto('/security');
    const security = await page.getByTestId('security-page').innerText();
    expect(security).not.toMatch(/server only sees ciphertext/i);
    expect(security).not.toMatch(/99\.9%\s*SLA guarantee/i);
    expect(security).toMatch(/Not the managed default/i);
    expect(security).toMatch(/Optional client/i);

    await page.goto('/enterprise');
    const enterprise = await page.getByTestId('enterprise-page').innerText();
    expect(enterprise).not.toMatch(/99\.9%\s*SLA guarantee/i);
    expect(enterprise).not.toMatch(/End-to-end encryption \(AES-256-GCM\)/i);
    expect(enterprise).toMatch(/Custom availability terms via MSA/i);
    await expect(
      page.locator('a[href="/contact?intent=enterprise"]').first(),
    ).toBeVisible();
  });

  test('SITE-128: public OSS free vs private paid copy', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page.getByTestId('pricing-public-org-faq')).toContainText(/public/i);
    await expect(page.getByTestId('pricing-public-org-faq')).toContainText(/without a subscription/i);
    const body = await page.locator('[data-testid="pricing-page"]').innerText();
    expect(body).toMatch(/Public organizations.*free/i);
    expect(body).toMatch(/Private hosted Sync requires a Team trial or subscription/i);
  });

  test('SITE-128 AC1 Pricing mentions public OSS free collaboration', async ({
    page,
  }) => {
    await page.goto('/pricing');
    const body = await page.locator('[data-testid="pricing-page"]').innerText();
    expect(body).toMatch(/Public organizations for open-source collaboration/i);
    expect(body).toMatch(/free/i);
    await expect(page.getByTestId('pricing-public-org-faq')).toContainText(
      /open-source collaboration/i,
    );
    await page.goto('/checkout');
    await expect(page.getByTestId('org-visibility')).toContainText(
      /free for open-source collaboration/i,
    );
  });

  test('SITE-128 AC2 Pricing states private hosted Sync is paid or trial', async ({
    page,
  }) => {
    await page.goto('/pricing');
    const body = await page.locator('[data-testid="pricing-page"]').innerText();
    expect(body).toMatch(/Private hosted Sync requires a Team trial or subscription/i);
    await expect(page.getByTestId('pricing-public-org-faq')).toContainText(
      /Private hosted Sync still needs\s+a Team trial or paid plan/i,
    );
    await page.goto('/checkout');
    await expect(page.getByTestId('org-visibility')).toContainText(
      /Team trial or\s+subscription/i,
    );
  });

  test('SITE-128 AC3 pricing keeps SITE-121 SLA and E2E limits', async ({
    page,
  }) => {
    await page.goto('/pricing');
    const body = await page.locator('[data-testid="pricing-page"]').innerText();
    expect(body).not.toMatch(/server only sees ciphertext/i);
    expect(body).not.toMatch(/99\.9%\s*SLA guarantee/i);
    expect(body).toMatch(/TLS in transit/i);
    expect(body).toMatch(/Custom availability terms via MSA/i);
    expect(body).toMatch(/Optional client-side end-to-end encryption/i);
    expect(body).toMatch(/Public organizations.*free/i);
  });

  test('SITE-128 AC4 public OSS pricing is shipped after BILLING-017', async ({
    page,
  }) => {
    await page.goto('/pricing');
    await expect(page.locator('.oss-note')).toContainText(
      /Public organizations for open-source collaboration on managed Sync are\s+free/i,
    );
    await expect(page.getByTestId('pricing-public-org-faq')).toBeVisible();
  });

  test('OSS pricing copy (SITE-128)', async ({ page }) => {
    await page.goto('/pricing');
    const body = await page.locator('[data-testid="pricing-page"]').innerText();
    expect(body).toMatch(/Public organizations.*free/i);
    expect(body).toMatch(/Private hosted Sync requires a Team trial or subscription/i);
    await expect(page.getByTestId('pricing-public-org-faq')).toContainText(
      /without a subscription/i,
    );
    expect(body).not.toMatch(/server only sees ciphertext/i);
    expect(body).not.toMatch(/99\.9%\s*SLA guarantee/i);
  });
});
