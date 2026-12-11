'use strict';

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('./pages/LoginPage.cjs');

test.describe('POM Auth — Login and Session', () => {
  test('customer login redirects to restaurants', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs('customer');
    await expect(page).toHaveURL('/restaurants', { timeout: 10000 });
  });

  test('admin login redirects to admin dashboard', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs('admin');
    await expect(page).toHaveURL('/admin', { timeout: 10000 });
    await expect(page.getByText('Admin Overview')).toBeVisible({ timeout: 5000 });
  });

  test('restaurant admin login redirects to restaurant dashboard', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs('restaurant');
    await expect(page).toHaveURL('/restaurant', { timeout: 10000 });
  });

  test('rider login redirects to rider dashboard', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs('rider');
    await expect(page).toHaveURL('/rider', { timeout: 10000 });
  });

  test('invalid credentials shows error toast', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('wrong@example.com', 'wrongpassword');
    // The app uses react-hot-toast; look for any error toast / failure indicator
    await expect(
      page.locator('[role="status"]').or(page.locator('.react-hot-toast')).or(page.getByText(/login failed|invalid|incorrect|credentials/i))
    ).toBeVisible({ timeout: 8000 });
  });

  test('protected route /orders redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/orders');
    await expect(page).toHaveURL('/login', { timeout: 5000 });
  });

  test('protected route /admin redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL('/login', { timeout: 5000 });
  });

  test('logout clears session and shows login link', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs('customer');
    await expect(page).toHaveURL('/restaurants', { timeout: 10000 });
    await page.getByRole('button', { name: /logout/i }).click();
    // Scope to navbar to avoid strict mode violation with footer link
    await expect(page.getByRole('navigation').getByRole('link', { name: /login/i })).toBeVisible({ timeout: 5000 });
  });

  test('login page shows demo credentials box', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await expect(loginPage.demoCredentialsBox).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('admin@foodapp.com')).toBeVisible();
  });
});
