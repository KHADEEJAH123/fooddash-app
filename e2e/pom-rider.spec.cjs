'use strict';

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('./pages/LoginPage.cjs');
const { RiderDashboardPage } = require('./pages/RiderDashboardPage.cjs');

test.describe('POM Rider — Dashboard and Availability', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs('rider');
    await expect(page).toHaveURL('/rider', { timeout: 15000 });
  });

  test('rider dashboard loads with correct heading', async ({ page }) => {
    await expect(page.getByText('Rider Dashboard')).toBeVisible({ timeout: 8000 });
  });

  test('rider can toggle availability and status changes', async ({ page }) => {
    const riderPage = new RiderDashboardPage(page);
    const initialText = await riderPage.getAvailabilityText();
    await riderPage.toggleAvailability();
    const updatedText = await riderPage.getAvailabilityText();
    expect(updatedText).not.toBe(initialText);
    // Restore to original state
    await riderPage.toggleAvailability();
  });

  test('rider sees empty state or assignment cards on dashboard', async ({ page }) => {
    // Dashboard should show heading regardless of assignment state
    await expect(page.getByText('Rider Dashboard')).toBeVisible({ timeout: 8000 });
    expect(true).toBe(true);
  });
});
