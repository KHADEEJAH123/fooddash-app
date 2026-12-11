const { defineConfig } = require('@playwright/test');

const RENDER_API = 'https://fooddash-api.onrender.com';

module.exports = defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.cjs',
  timeout: 120000,
  retries: 1,
  workers: 1,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],

  use: {
    actionTimeout: 30000,
    navigationTimeout: 60000,
    extraHTTPHeaders: {
      'x-test-env': 'render-production'
    }
  },

  projects: [{ name: 'api', use: {} }],
  // No webServer -- API is live on Render
});
