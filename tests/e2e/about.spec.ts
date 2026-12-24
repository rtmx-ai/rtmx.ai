import { test, expect } from '@playwright/test';

/**
 * REQ-SITE-014: /about is reachable and shows company info plus a founder bio.
 */

test.describe('About page (SITE-014)', () => {
  test('footer About link reaches /about with company and founder bio', async ({ page }) => {
    await page.goto('/');
    const about = page.getByTestId('product-footer').getByRole('link', { name: 'About' });
    await expect(about).toBeVisible();
    await about.click();
    await expect(page).toHaveURL(/\/about\/?$/);
    await expect(page.getByRole('heading', { name: 'About RTMX' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Company' })).toBeVisible();
    await expect(page.locator('.about-page')).toContainText('ioTACTICAL LLC');
    await expect(page.getByRole('heading', { name: 'Founder' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ryan McLean' })).toBeVisible();
    await expect(page.locator('.founder-card')).toContainText(/TAK\.gov|defense software/i);
  });
});
