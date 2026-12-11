'use strict';

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('./pages/LoginPage.cjs');
const { RestaurantDashboardPage } = require('./pages/RestaurantDashboardPage.cjs');

test.describe('POM Restaurant Admin — Dashboard and Menu', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs('restaurant');
    await expect(page).toHaveURL('/restaurant', { timeout: 15000 });
  });

  test('dashboard shows Incoming Orders heading', async ({ page }) => {
    await expect(page.getByText('Incoming Orders')).toBeVisible({ timeout: 8000 });
  });

  test('orders page has PENDING status tab', async ({ page }) => {
    await page.goto('/restaurant/orders');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Order Management')).toBeVisible({ timeout: 8000 });
    await expect(page.getByRole('button', { name: /PENDING/i })).toBeVisible({ timeout: 5000 });
  });

  test('menu manager page loads and shows existing categories', async ({ page }) => {
    await page.goto('/restaurant/menu');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Menu Manager')).toBeVisible({ timeout: 8000 });
    await expect(page.getByText('Signature Burgers')).toBeVisible({ timeout: 8000 });
  });

  test('menu manager shows add new category input', async ({ page }) => {
    await page.goto('/restaurant/menu');
    await page.waitForLoadState('networkidle');
    await expect(page.getByPlaceholder('New category name')).toBeVisible({ timeout: 8000 });
  });

  test('can type a new category name', async ({ page }) => {
    await page.goto('/restaurant/menu');
    await page.waitForLoadState('networkidle');
    const input = page.getByPlaceholder('New category name');
    await expect(input).toBeVisible({ timeout: 8000 });
    await input.fill('Specials of the Week');
    const value = await input.inputValue();
    expect(value).toBe('Specials of the Week');
  });
});
