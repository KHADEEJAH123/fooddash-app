const { test, expect } = require('@playwright/test');

const API = `${process.env.API_URL || 'http://localhost:5000'}/api`;

test.describe('Health & Public Endpoints', () => {
  test('health check returns ok', async ({ request }) => {
    const r = await request.get(`${API}/health`);
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('ok');
    expect(body.data.database).toBe('connected');
  });

  test('restaurants list returns approved restaurants', async ({ request }) => {
    const r = await request.get(`${API}/restaurants`);
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.data.length).toBeGreaterThanOrEqual(5);
    body.data.data.forEach(restaurant => {
      expect(restaurant.isApproved).toBe(true);
      expect(restaurant.isActive).toBe(true);
    });
  });

  test('restaurants search works', async ({ request }) => {
    const r = await request.get(`${API}/restaurants?search=burger`);
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.data.length).toBeGreaterThanOrEqual(1);
    expect(body.data.data[0].name.toLowerCase()).toContain('burger');
  });

  test('cuisine type filter works', async ({ request }) => {
    const r = await request.get(`${API}/restaurants?cuisineType=Japanese`);
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.data.length).toBeGreaterThanOrEqual(1);
    body.data.data.forEach(restaurant => expect(restaurant.cuisineType).toBe('Japanese'));
  });

  test('restaurant menu is public', async ({ request }) => {
    const listR = await request.get(`${API}/restaurants`);
    const { data: { data: restaurants } } = await listR.json();
    const id = restaurants[0].id;
    const r = await request.get(`${API}/restaurants/${id}/menu`);
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.categories.length).toBeGreaterThanOrEqual(1);
    body.data.categories.forEach(cat => expect(cat.items.length).toBeGreaterThanOrEqual(1));
  });

  test('unknown restaurant returns 404', async ({ request }) => {
    const r = await request.get(`${API}/restaurants/999999`);
    expect(r.status()).toBe(404);
  });
});

test.describe('Authentication', () => {
  test('customer registration works', async ({ request }) => {
    const r = await request.post(`${API}/auth/register`, {
      data: { firstName: 'Test', lastName: 'PW', email: `test-pw-${Date.now()}@example.com`, password: 'Password1!', phone: '5559990001' }
    });
    expect(r.status()).toBe(201);
    const body = await r.json();
    expect(body.data.accessToken).toBeTruthy();
    expect(body.data.user.role).toBe('CUSTOMER');
    expect(body.data.user.passwordHash).toBeUndefined();
  });

  test('duplicate email returns 409', async ({ request }) => {
    const r = await request.post(`${API}/auth/register`, {
      data: { firstName: 'A', lastName: 'B', email: 'admin@foodapp.com', password: 'Password1!', phone: '5559990002' }
    });
    expect(r.status()).toBe(409);
    const body = await r.json();
    expect(body.error.code).toBe('EMAIL_EXISTS');
  });

  test('short password returns 400', async ({ request }) => {
    const r = await request.post(`${API}/auth/register`, {
      data: { firstName: 'A', lastName: 'B', email: 'short@example.com', password: 'short', phone: '5559990003' }
    });
    expect(r.status()).toBe(400);
    expect((await r.json()).error.code).toBe('VALIDATION_ERROR');
  });

  test('admin login succeeds', async ({ request }) => {
    const r = await request.post(`${API}/auth/login`, {
      data: { email: 'admin@foodapp.com', password: 'Admin@123' }
    });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.user.role).toBe('SUPER_ADMIN');
    expect(body.data.accessToken).toBeTruthy();
    expect(body.data.refreshToken).toBeTruthy();
  });

  test('wrong password returns 401', async ({ request }) => {
    const r = await request.post(`${API}/auth/login`, {
      data: { email: 'admin@foodapp.com', password: 'wrongpassword' }
    });
    expect(r.status()).toBe(401);
    expect((await r.json()).error.code).toBe('INVALID_CREDENTIALS');
  });

  test('protected endpoint requires token', async ({ request }) => {
    const r = await request.get(`${API}/customers/profile`);
    expect(r.status()).toBe(401);
  });

  test('refresh token works', async ({ request }) => {
    const login = await request.post(`${API}/auth/login`, { data: { email: 'customer1@test.com', password: 'Customer@123' } });
    const { data: { refreshToken } } = await login.json();
    const r = await request.post(`${API}/auth/refresh`, { data: { refreshToken } });
    expect(r.ok()).toBeTruthy();
    expect((await r.json()).data.accessToken).toBeTruthy();
  });
});

test.describe('Customer Flows', () => {
  let token;

  test.beforeAll(async ({ request }) => {
    const r = await request.post(`${API}/auth/login`, { data: { email: 'customer1@test.com', password: 'Customer@123' } });
    const body = await r.json();
    token = body.data.accessToken;
  });

  test('get customer profile', async ({ request }) => {
    const r = await request.get(`${API}/customers/profile`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.email).toBe('customer1@test.com');
    expect(body.data.passwordHash).toBeUndefined();
  });

  test('list delivery addresses', async ({ request }) => {
    const r = await request.get(`${API}/customers/addresses`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    expect(Array.isArray((await r.json()).data)).toBe(true);
  });

  test('add delivery address', async ({ request }) => {
    const r = await request.post(`${API}/customers/addresses`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { label: 'Test Address', street: '99 Test Lane', city: 'Springfield', state: 'IL', zipCode: '62799' }
    });
    expect(r.status()).toBe(201);
  });

  test('validate coupon SAVE10', async ({ request }) => {
    const r = await request.post(`${API}/coupons/validate`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { code: 'SAVE10', subtotal: 20.00 }
    });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.discountAmount).toBe(2);
  });

  test('expired coupon returns 422', async ({ request }) => {
    const r = await request.post(`${API}/coupons/validate`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { code: 'NONEXISTENT', subtotal: 20.00 }
    });
    expect(r.status()).toBe(422);
    expect((await r.json()).error.code).toBe('COUPON_INVALID');
  });

  test('coupon below minimum returns 422', async ({ request }) => {
    const r = await request.post(`${API}/coupons/validate`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { code: 'FLAT5', subtotal: 10.00 }
    });
    expect(r.status()).toBe(422);
    expect((await r.json()).error.code).toBe('COUPON_MIN_NOT_MET');
  });

  test('view order history', async ({ request }) => {
    const r = await request.get(`${API}/orders`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    expect(Array.isArray((await r.json()).data.data)).toBe(true);
  });
});

test.describe('Cart Operations', () => {
  let token;
  let firstItemId;

  test.beforeAll(async ({ request }) => {
    const login = await request.post(`${API}/auth/login`, { data: { email: 'customer2@test.com', password: 'Customer@123' } });
    token = (await login.json()).data.accessToken;
    const restaurants = await request.get(`${API}/restaurants`);
    const rList = (await restaurants.json()).data.data;
    const menu = await request.get(`${API}/restaurants/${rList[0].id}/menu`);
    const menuBody = await menu.json();
    firstItemId = menuBody.data.categories[0].items[0].id;
  });

  test('get empty cart', async ({ request }) => {
    const r = await request.get(`${API}/cart`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
  });

  test('add item to cart', async ({ request }) => {
    // Clear cart first
    await request.delete(`${API}/cart`, { headers: { Authorization: `Bearer ${token}` } });
    const r = await request.post(`${API}/cart`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { foodItemId: firstItemId, quantity: 2 }
    });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.itemCount).toBe(2);
    expect(body.data.subtotal).toBeGreaterThan(0);
  });

  test('adding same item increases quantity', async ({ request }) => {
    const r = await request.post(`${API}/cart`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { foodItemId: firstItemId, quantity: 1 }
    });
    expect(r.ok()).toBeTruthy();
    expect((await r.json()).data.itemCount).toBe(3);
  });

  test('clear cart', async ({ request }) => {
    const r = await request.delete(`${API}/cart`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
  });
});

test.describe('Admin Endpoints', () => {
  let token;

  test.beforeAll(async ({ request }) => {
    const login = await request.post(`${API}/auth/login`, { data: { email: 'admin@foodapp.com', password: 'Admin@123' } });
    token = (await login.json()).data.accessToken;
  });

  test('list all users', async ({ request }) => {
    const r = await request.get(`${API}/admin/users`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    expect((await r.json()).data.pagination.total).toBeGreaterThanOrEqual(10);
  });

  test('filter users by role', async ({ request }) => {
    const r = await request.get(`${API}/admin/users?role=CUSTOMER`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    body.data.data.forEach(u => expect(u.role).toBe('CUSTOMER'));
  });

  test('list all restaurants as admin', async ({ request }) => {
    const r = await request.get(`${API}/admin/restaurants`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    expect((await r.json()).data.pagination.total).toBeGreaterThanOrEqual(5);
  });

  test('get platform settings', async ({ request }) => {
    const r = await request.get(`${API}/admin/settings`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.delivery_fee).toBe('2.99');
    expect(body.data.tax_rate).toBe('0.10');
  });

  test('sales report returns totals', async ({ request }) => {
    const r = await request.get(`${API}/admin/reports/sales`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(typeof body.data.totalOrders).toBe('number');
    expect(typeof body.data.totalRevenue).toBe('number');
  });

  test('popular items report', async ({ request }) => {
    const r = await request.get(`${API}/admin/reports/popular-items`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    expect(Array.isArray((await r.json()).data)).toBe(true);
  });

  test('customer cannot access admin routes', async ({ request }) => {
    const login = await request.post(`${API}/auth/login`, { data: { email: 'customer1@test.com', password: 'Customer@123' } });
    const custToken = (await login.json()).data.accessToken;
    const r = await request.get(`${API}/admin/users`, { headers: { Authorization: `Bearer ${custToken}` } });
    expect(r.status()).toBe(403);
  });

  test('list coupons', async ({ request }) => {
    const r = await request.get(`${API}/admin/coupons`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    expect((await r.json()).data.pagination.total).toBeGreaterThanOrEqual(5);
  });
});

test.describe('Restaurant Admin', () => {
  let token;
  let restaurantId;

  test.beforeAll(async ({ request }) => {
    const login = await request.post(`${API}/auth/login`, { data: { email: 'owner@burgerpalace.com', password: 'Restaurant@123' } });
    const body = await login.json();
    token = body.data.accessToken;
    const adminLogin = await request.post(`${API}/auth/login`, { data: { email: 'admin@foodapp.com', password: 'Admin@123' } });
    const adminToken = (await adminLogin.json()).data.accessToken;
    const r = await request.get(`${API}/admin/restaurants`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const restaurants = (await r.json()).data.data;
    restaurantId = restaurants.find(r => r.name === 'Burger Palace')?.id;
  });

  test('list categories for own restaurant', async ({ request }) => {
    const r = await request.get(`${API}/restaurants/${restaurantId}/categories`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    expect((await r.json()).data.length).toBeGreaterThanOrEqual(3);
  });

  test('view pending orders', async ({ request }) => {
    const r = await request.get(`${API}/restaurant/orders?status=PENDING`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    expect(Array.isArray((await r.json()).data.data)).toBe(true);
  });
});

test.describe('Rider Flows', () => {
  let token;

  test.beforeAll(async ({ request }) => {
    const login = await request.post(`${API}/auth/login`, { data: { email: 'carlos@rider.com', password: 'Rider@123' } });
    token = (await login.json()).data.accessToken;
  });

  test('get rider profile', async ({ request }) => {
    const r = await request.get(`${API}/rider/profile`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.vehicleType).toBe('Motorcycle');
  });

  test('set availability to offline', async ({ request }) => {
    const r = await request.patch(`${API}/rider/profile/availability`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { isAvailable: false }
    });
    expect(r.ok()).toBeTruthy();
    expect((await r.json()).data.isAvailable).toBe(false);
  });

  test('set availability back to online', async ({ request }) => {
    const r = await request.patch(`${API}/rider/profile/availability`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { isAvailable: true }
    });
    expect(r.ok()).toBeTruthy();
    expect((await r.json()).data.isAvailable).toBe(true);
  });

  test('list assignments', async ({ request }) => {
    const r = await request.get(`${API}/rider/assignments`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok()).toBeTruthy();
    expect(Array.isArray((await r.json()).data)).toBe(true);
  });
});
