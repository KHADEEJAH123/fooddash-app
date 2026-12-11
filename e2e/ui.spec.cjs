const { test, expect } = require('@playwright/test');

test.describe('Public Pages', () => {
  test('home page loads and shows restaurants', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // Should show restaurant cards
    await expect(page.getByText('Order Food Online')).toBeVisible({ timeout: 10000 });
    // Should show at least one restaurant card
    const cards = page.locator('a[href^="/restaurants/"]');
    await expect(cards.first()).toBeVisible({ timeout: 10000 });
  });

  test('shows all 5 restaurants', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const cards = page.locator('a[href^="/restaurants/"]');
    await expect(cards).toHaveCount(5, { timeout: 10000 });
  });

  test('cuisine filter works', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Japanese' }).click();
    await page.waitForLoadState('networkidle');
    const cards = page.locator('a[href^="/restaurants/"]');
    await expect(cards).toHaveCount(1, { timeout: 5000 });
    await expect(page.getByText('Sushi Garden')).toBeVisible();
  });

  test('search filters restaurants', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.getByPlaceholder(/search/i).fill('italian');
    await page.waitForTimeout(1000);
    await expect(page.getByText('Bella Italia')).toBeVisible({ timeout: 5000 });
  });

  test('restaurant detail page shows menu', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('a[href^="/restaurants/"]').first().click();
    await page.waitForLoadState('networkidle');
    // Should show menu categories
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Authentication', () => {
  test('login page shows form', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible();
    await expect(page.getByPlaceholder('••••••••')).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
  });

  test('shows demo credentials on login page', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByText('Demo credentials')).toBeVisible();
    await expect(page.getByText('admin@foodapp.com')).toBeVisible();
  });

  test('wrong credentials shows error toast', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('you@example.com').fill('wrong@example.com');
    await page.getByPlaceholder('••••••••').fill('wrongpass');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page.getByText(/invalid/i)).toBeVisible({ timeout: 5000 });
  });

  test('customer login redirects to restaurants', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('you@example.com').fill('customer1@test.com');
    await page.getByPlaceholder('••••••••').fill('Customer@123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL('/restaurants', { timeout: 10000 });
  });

  test('admin login redirects to admin dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('you@example.com').fill('admin@foodapp.com');
    await page.getByPlaceholder('••••••••').fill('Admin@123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL('/admin', { timeout: 10000 });
    await expect(page.getByText('Admin Overview')).toBeVisible({ timeout: 5000 });
  });

  test('register page shows form', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByPlaceholder('John')).toBeVisible();
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible();
    await expect(page.getByRole('button', { name: /create account/i })).toBeVisible();
  });

  test('protected route redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/orders');
    await expect(page).toHaveURL('/login', { timeout: 5000 });
  });
});

test.describe('Customer Shopping Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Log in as customer
    await page.goto('/login');
    await page.getByPlaceholder('you@example.com').fill('customer3@test.com');
    await page.getByPlaceholder('••••••••').fill('Customer@123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL('/restaurants', { timeout: 10000 });
  });

  test('browse restaurants while logged in', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Order Food Online')).toBeVisible();
    const cards = page.locator('a[href^="/restaurants/"]');
    await expect(cards).toHaveCount(5, { timeout: 10000 });
  });

  test('view order history (empty for new customer)', async ({ page }) => {
    await page.goto('/orders');
    await expect(page.getByText('My Orders')).toBeVisible({ timeout: 5000 });
  });

  test('navbar shows cart icon for customer', async ({ page }) => {
    await expect(page.locator('nav a[href="/cart"]')).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Restaurant Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('you@example.com').fill('owner@burgerpalace.com');
    await page.getByPlaceholder('••••••••').fill('Restaurant@123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL('/restaurant', { timeout: 10000 });
  });

  test('dashboard shows incoming orders panel', async ({ page }) => {
    await expect(page.getByText('Incoming Orders')).toBeVisible({ timeout: 5000 });
  });

  test('dashboard has links to orders and menu', async ({ page }) => {
    await expect(page.getByRole('link', { name: /All orders/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Menu/i })).toBeVisible();
  });

  test('menu manager page loads', async ({ page }) => {
    await page.goto('/restaurant/menu');
    await expect(page.getByText('Menu Manager')).toBeVisible({ timeout: 5000 });
    await expect(page.getByPlaceholder('New category name')).toBeVisible();
  });

  test('orders page has status tabs', async ({ page }) => {
    await page.goto('/restaurant/orders');
    await expect(page.getByText('Order Management')).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('button', { name: /PENDING/i })).toBeVisible();
  });
});

test.describe('Rider Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('you@example.com').fill('carlos@rider.com');
    await page.getByPlaceholder('••••••••').fill('Rider@123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL('/rider', { timeout: 10000 });
  });

  test('rider dashboard shows availability toggle', async ({ page }) => {
    await expect(page.getByText('Rider Dashboard')).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('button', { name: /online|offline/i })).toBeVisible();
  });

  test('rider can toggle availability', async ({ page }) => {
    const toggleBtn = page.getByRole('button', { name: /online|offline/i });
    const initialText = await toggleBtn.textContent();
    await toggleBtn.click();
    await page.waitForTimeout(1000);
    const newText = await toggleBtn.textContent();
    expect(newText).not.toBe(initialText);
  });
});

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('you@example.com').fill('admin@foodapp.com');
    await page.getByPlaceholder('••••••••').fill('Admin@123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL('/admin', { timeout: 10000 });
  });

  test('dashboard shows stats cards', async ({ page }) => {
    await expect(page.getByText('Admin Overview')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Users')).toBeVisible();
    await expect(page.getByText('Restaurants')).toBeVisible();
  });

  test('user management page loads with data', async ({ page }) => {
    await page.goto('/admin/users');
    await expect(page.getByText('User Management')).toBeVisible({ timeout: 5000 });
    // Should show users in table
    await expect(page.locator('tbody tr').first()).toBeVisible({ timeout: 5000 });
  });

  test('restaurant management page loads', async ({ page }) => {
    await page.goto('/admin/restaurants');
    await expect(page.getByText('Restaurant Management')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('tbody tr').first()).toBeVisible({ timeout: 5000 });
  });

  test('reports page loads with charts', async ({ page }) => {
    await page.goto('/admin/reports');
    await expect(page.getByText('Reports & Analytics')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Total Orders')).toBeVisible();
    await expect(page.getByText('Revenue')).toBeVisible();
  });

  test('role filter on users page works', async ({ page }) => {
    await page.goto('/admin/users');
    await page.selectOption('select', 'CUSTOMER');
    await page.waitForTimeout(500);
    // All visible roles should be CUSTOMER
    const roleBadges = page.locator('tbody tr td:nth-child(3) span');
    const count = await roleBadges.count();
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(roleBadges.nth(i)).toHaveText('CUSTOMER');
    }
  });
});

test.describe('Logout', () => {
  test('logout clears session and redirects', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('you@example.com').fill('customer1@test.com');
    await page.getByPlaceholder('••••••••').fill('Customer@123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL('/restaurants', { timeout: 10000 });
    // Click logout
    await page.getByRole('button', { name: /logout/i }).click();
    // Should redirect to home and login link should appear
    await expect(page.getByRole('link', { name: /login/i })).toBeVisible({ timeout: 5000 });
  });
});
