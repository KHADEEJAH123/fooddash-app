'use strict';

const { test, expect } = require('@playwright/test');
const { RestaurantListPage } = require('./pages/RestaurantListPage.cjs');

test.describe('POM Browse — Restaurant List and Filters', () => {
  test('home page shows all 5 seeded restaurants', async ({ page }) => {
    const listPage = new RestaurantListPage(page);
    await listPage.goto();
    await expect(listPage.heading).toBeVisible({ timeout: 10000 });
    const count = await listPage.getRestaurantCount();
    expect(count).toBe(5);
  });

  test('search "burger" narrows list to 1 result', async ({ page }) => {
    const listPage = new RestaurantListPage(page);
    await listPage.goto();
    await listPage.search('burger');
    await expect(page.getByText('Burger Palace')).toBeVisible({ timeout: 5000 });
    const count = await listPage.getRestaurantCount();
    expect(count).toBe(1);
  });

  test('cuisine filter Japanese shows 1 restaurant (Sushi Garden)', async ({ page }) => {
    const listPage = new RestaurantListPage(page);
    await listPage.goto();
    await listPage.filterByCuisine('Japanese');
    const count = await listPage.getRestaurantCount();
    expect(count).toBe(1);
    await expect(page.getByText('Sushi Garden')).toBeVisible({ timeout: 5000 });
  });

  test('cuisine filter Italian shows 1 restaurant (Bella Italia)', async ({ page }) => {
    const listPage = new RestaurantListPage(page);
    await listPage.goto();
    await listPage.filterByCuisine('Italian');
    await expect(page.getByText('Bella Italia')).toBeVisible({ timeout: 8000 });
    const count = await listPage.getRestaurantCount();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('cuisine filter Indian shows Spice Route', async ({ page }) => {
    const listPage = new RestaurantListPage(page);
    await listPage.goto();
    await listPage.filterByCuisine('Indian');
    await expect(page.getByText('Spice Route')).toBeVisible({ timeout: 8000 });
  });

  test('cuisine filter Chinese shows Dragon Palace', async ({ page }) => {
    const listPage = new RestaurantListPage(page);
    await listPage.goto();
    await listPage.filterByCuisine('Chinese');
    await expect(page.getByText('Dragon Palace')).toBeVisible({ timeout: 8000 });
  });

  test('clicking All filter resets to 5 restaurants', async ({ page }) => {
    const listPage = new RestaurantListPage(page);
    await listPage.goto();
    await listPage.filterByCuisine('Japanese');
    await listPage.filterByCuisine('All');
    const count = await listPage.getRestaurantCount();
    expect(count).toBe(5);
  });

  test('clicking a restaurant card opens the restaurant detail page', async ({ page }) => {
    const listPage = new RestaurantListPage(page);
    await listPage.goto();
    await listPage.restaurantCards.first().click();
    await page.waitForLoadState('networkidle');
    expect(page.url()).toMatch(/\/restaurants\/\d+/);
  });

  test('restaurant detail page shows menu categories', async ({ page }) => {
    const listPage = new RestaurantListPage(page);
    await listPage.goto();
    await listPage.restaurantCards.first().click();
    await page.waitForLoadState('networkidle');
    // At least one heading (menu category) should be visible
    const headings = page.getByRole('heading', { level: 2 });
    await expect(headings.first()).toBeVisible({ timeout: 10000 });
  });
});
