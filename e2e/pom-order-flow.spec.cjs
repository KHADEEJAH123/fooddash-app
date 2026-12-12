'use strict';

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('./pages/LoginPage.cjs');

test.describe('POM Full E2E Ordering Lifecycle', () => {
  test('customer orders, restaurant prepares, rider delivers, customer reviews', async ({ page }) => {
    test.setTimeout(180000);
    const loginPage = new LoginPage(page);

    // 1. Customer logs in & clears any leftover cart items
    await loginPage.goto();
    await loginPage.loginAs('customer4');
    await expect(page).toHaveURL('/restaurants', { timeout: 15000 });

    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    const clearBtn = page.getByRole('button', { name: /clear cart/i });
    if (await clearBtn.isVisible().catch(() => false)) {
      await clearBtn.click();
      await expect(page.getByText('Your cart is empty')).toBeVisible({ timeout: 5000 });
    }

    // 2. Customer browses Burger Palace & adds Classic Smash Burger (x2)
    await page.goto('/restaurants');
    await page.waitForLoadState('networkidle');
    await page.getByText('Burger Palace').first().click();
    await expect(page.getByRole('heading', { name: 'Burger Palace' })).toBeVisible({ timeout: 10000 });

    const burgerCard = page.locator('div.bg-white', { hasText: 'Classic Smash Burger' }).first();
    const addButton = burgerCard.getByRole('button', { name: 'Add' });
    await addButton.click();
    await expect(page.locator('nav a[href="/cart"]')).toContainText('1', { timeout: 8000 });
    await addButton.click();
    await expect(page.locator('nav a[href="/cart"]')).toContainText('2', { timeout: 8000 });

    // 3. Customer reviews Cart, applies SAVE10 coupon, and proceeds to Checkout
    await page.locator('nav a[href="/cart"]').click();
    await expect(page).toHaveURL('/cart', { timeout: 10000 });
    await expect(page.getByRole('heading', { name: 'Classic Smash Burger' })).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('$25.98').first()).toBeVisible({ timeout: 5000 });

    await page.getByPlaceholder('Coupon code').fill('SAVE10');
    await page.getByPlaceholder('Coupon code').press('Enter');
    await expect(page.getByText(/Saving \$/i)).toBeVisible({ timeout: 8000 });

    await page.getByRole('button', { name: /checkout/i }).click();
    await expect(page).toHaveURL('/checkout', { timeout: 10000 });

    // 4. Wait for saved addresses to load; add one if none saved, then choose Card payment & Place Order
    const savedAddressRadio = page.locator('input[name="address"]').first();
    const labelInput = page.getByPlaceholder('Label (e.g. Home)');
    await expect(savedAddressRadio.or(labelInput)).toBeVisible({ timeout: 10000 });
    if (!(await savedAddressRadio.isVisible().catch(() => false))) {
      await labelInput.fill('Home');
      await page.getByPlaceholder('Street Address').fill('123 Oak Drive');
      await page.getByPlaceholder('City').fill('Springfield');
      await page.getByPlaceholder('State / Province').fill('IL');
      await page.getByPlaceholder('ZIP / Postal Code').fill('62705');
      await page.getByRole('button', { name: /save delivery address/i }).click();
      await expect(savedAddressRadio).toBeVisible({ timeout: 8000 });
    }

    await page.getByText('Card (Simulated)').click();
    await page.getByRole('button', { name: /place order/i }).click();

    await expect(page).toHaveURL(/\/orders\/\d+/, { timeout: 15000 });
    const orderId = page.url().match(/\/orders\/(\d+)/)[1];
    await expect(page.getByRole('heading', { name: `Order #${orderId}` })).toBeVisible({ timeout: 8000 });
    await expect(page.getByText('PENDING', { exact: true }).first()).toBeVisible({ timeout: 5000 });

    // 5. Restaurant Admin accepts & progresses order through PREPARING -> READY_FOR_PICKUP
    await page.getByRole('button', { name: /logout/i }).click();
    await expect(page).toHaveURL(/\/($|login)/, { timeout: 10000 });

    await loginPage.goto();
    await loginPage.loginAs('restaurant');
    await expect(page).toHaveURL('/restaurant', { timeout: 15000 });

    const incomingCard = page.locator('div.bg-white', { hasText: `Order #${orderId}` }).first();
    await expect(incomingCard).toBeVisible({ timeout: 10000 });
    await incomingCard.getByRole('button', { name: /accept/i }).click();
    await expect(page.getByText('Accepted!').first()).toBeVisible({ timeout: 8000 });

    await page.getByRole('link', { name: /all orders/i }).click();
    await expect(page).toHaveURL('/restaurant/orders', { timeout: 10000 });

    const orderCard = page.locator('div.bg-white', { hasText: `Order #${orderId}` }).first();
    await expect(orderCard).toBeVisible({ timeout: 8000 });
    await orderCard.getByRole('button', { name: /mark as preparing/i }).click();
    await expect(orderCard.getByRole('button', { name: /mark as ready for pickup/i })).toBeVisible({ timeout: 8000 });
    await orderCard.getByRole('button', { name: /mark as ready for pickup/i }).click();
    await expect(orderCard.getByText('READY FOR PICKUP')).toBeVisible({ timeout: 8000 });

    // 6. Rider logs in, accepts assignment, confirms pickup, and marks delivered
    let deliveredByRider = false;
    for (const riderEmail of ['carlos@rider.com', 'diana@rider.com', 'ahmed@rider.com']) {
      await page.getByRole('button', { name: /logout/i }).click();
      await expect(page).toHaveURL(/\/($|login)/, { timeout: 10000 });
      await loginPage.goto();
      const assignmentsPromise = page.waitForResponse(r => r.url().includes('/rider/assignments') && r.status() === 200, { timeout: 15000 });
      await loginPage.login(riderEmail, 'Rider@123');
      await expect(page).toHaveURL('/rider', { timeout: 15000 });
      await assignmentsPromise;

      const acceptBtn = page.getByRole('button', { name: /^Accept$/ }).first();
      const hasAssignment = await acceptBtn.waitFor({ state: 'visible', timeout: 4000 }).then(() => true).catch(() => false);
      if (hasAssignment) {
        await acceptBtn.click();
        const pickupBtn = page.getByRole('button', { name: /confirm pickup/i }).first();
        await expect(pickupBtn).toBeVisible({ timeout: 8000 });
        await pickupBtn.click();

        const deliveredBtn = page.getByRole('button', { name: /mark delivered/i }).first();
        await expect(deliveredBtn).toBeVisible({ timeout: 8000 });
        await deliveredBtn.click();
        await expect(page.getByText('Done!').first()).toBeVisible({ timeout: 8000 });
        deliveredByRider = true;
        break;
      }
    }
    expect(deliveredByRider).toBe(true);

    // 7. Customer logs back in, sees DELIVERED status, and submits a 5-star review
    await page.getByRole('button', { name: /logout/i }).click();
    await expect(page).toHaveURL(/\/($|login)/, { timeout: 10000 });
    await loginPage.goto();
    await loginPage.loginAs('customer4');
    await expect(page).toHaveURL('/restaurants', { timeout: 15000 });

    await page.goto(`/orders/${orderId}`);
    await expect(page.getByText('DELIVERED', { exact: true }).first()).toBeVisible({ timeout: 10000 });
    await page.getByPlaceholder('Share your experience...').fill('Amazing smash burger and super fast delivery!');
    await page.getByRole('button', { name: /submit review/i }).click();
    await expect(page.getByText(/Reviewed ★+/)).toBeVisible({ timeout: 8000 });
  });
});
