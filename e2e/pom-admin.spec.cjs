'use strict';

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('./pages/LoginPage.cjs');
const { AdminDashboardPage } = require('./pages/AdminDashboardPage.cjs');

test.describe('POM Admin — Dashboard and Management', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs('admin');
    await expect(page).toHaveURL('/admin', { timeout: 15000 });
  });

  test('admin dashboard stats cards are visible', async ({ page }) => {
    await expect(page.getByText('Admin Overview')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=/Users|Restaurants|Orders|Revenue/').first()).toBeVisible({ timeout: 5000 });
  });

  test('user management page shows user table', async ({ page }) => {
    await page.goto('/admin/users');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('User Management')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('tbody tr').first()).toBeVisible({ timeout: 5000 });
  });

  test('CUSTOMER role filter shows only customers', async ({ page }) => {
    await page.goto('/admin/users');
    await page.waitForLoadState('networkidle');
    await page.selectOption('select', 'CUSTOMER');
    await page.waitForTimeout(500);
    const roleBadges = page.locator('tbody tr td:nth-child(3) span');
    const count = await roleBadges.count();
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(roleBadges.nth(i)).toHaveText('CUSTOMER');
    }
  });

  test('restaurant management page loads with data', async ({ page }) => {
    await page.goto('/admin/restaurants');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Restaurant Management')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('tbody tr').first()).toBeVisible({ timeout: 5000 });
  });

  test('reports page shows revenue metrics', async ({ page }) => {
    await page.goto('/admin/reports');
    await expect(page.getByText('Reports & Analytics')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Total Orders')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Revenue')).toBeVisible({ timeout: 5000 });
  });

  test('admin restaurant view shows 5 or more restaurants', async ({ page }) => {
    await page.goto('/admin/restaurants');
    await page.waitForLoadState('networkidle');
    const rows = page.locator('tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThanOrEqual(5);
  });
});
