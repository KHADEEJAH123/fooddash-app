const { test, expect } = require('@playwright/test');
const API = 'https://fooddash-api-03lv.onrender.com/api';

test.describe('Production Smoke Tests', () => {
  test('health check returns ok', async ({ request }) => {
    const r = await request.get(`${API}/health`);
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.status).toBe('ok');
    expect(body.data.database).toBe('connected');
    console.log('Health:', body.data);
  });

  test('restaurants are seeded and public', async ({ request }) => {
    const r = await request.get(`${API}/restaurants`);
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.pagination.total).toBeGreaterThanOrEqual(5);
    console.log('Restaurants:', body.data.data.map(r => r.name).join(', '));
  });

  test('admin login works on production', async ({ request }) => {
    const r = await request.post(`${API}/auth/login`, {
      data: { email: 'admin@foodapp.com', password: 'Admin@123' }
    });
    expect(r.ok()).toBeTruthy();
    const body = await r.json();
    expect(body.data.user.role).toBe('SUPER_ADMIN');
    expect(body.data.accessToken).toBeTruthy();
    console.log('Admin login: OK, role =', body.data.user.role);
  });

  test('customer login works on production', async ({ request }) => {
    const r = await request.post(`${API}/auth/login`, {
      data: { email: 'customer1@test.com', password: 'Customer@123' }
    });
    expect(r.ok()).toBeTruthy();
    console.log('Customer login: OK');
  });
});
