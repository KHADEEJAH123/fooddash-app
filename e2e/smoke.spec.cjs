const { test, expect } = require('@playwright/test');

test('API health check', async ({ request }) => {
  const r = await request.get('http://localhost:5000/api/health');
  expect(r.ok()).toBeTruthy();
  const body = await r.json();
  expect(body.data.status).toBe('ok');
  expect(body.data.database).toBe('connected');
});

test('restaurants are seeded', async ({ request }) => {
  const r = await request.get('http://localhost:5000/api/restaurants');
  expect(r.ok()).toBeTruthy();
  expect((await r.json()).data.pagination.total).toBeGreaterThanOrEqual(5);
});
