const { defineConfig } = require('@playwright/test');
const RENDER_API = 'https://fooddash-api-03lv.onrender.com';
process.env.API_URL = process.env.API_URL || RENDER_API;
module.exports = defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.cjs',
  timeout: 120000,
  retries: 1,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { actionTimeout: 30000, navigationTimeout: 60000 },
  projects: [{ name: 'api', use: {} }],
});
