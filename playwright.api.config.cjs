const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.cjs',
  timeout: 60000,
  retries: 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { actionTimeout: 15000, navigationTimeout: 15000 },
  projects: [{ name: 'api', use: {} }],
  // No webServer - start backend manually: cd backend && npm start
});