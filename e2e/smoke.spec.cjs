const { test, expect } = require('@playwright/test');

const API = `${process.env.API_URL || 'http://localhost:5000'}/api`;

test('API health check', async ({ request }) => {
  const r = await request.get(`${API}/health`);
  expect(r.ok()).toBeTruthy();
  const body = await r.json();
  expect(body.data.status).toBe('ok');
  expect(body.data.database).toBe('connected');
});

test('restaurants are seeded', async ({ request }) => {
  const r = await request.get(`${API}/restaurants`);
  expect(r.ok()).toBeTruthy();
  expect((await r.json()).data.pagination.total).toBeGreaterThanOrEqual(5);
});
