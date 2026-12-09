import { defineConfig } from '@playwright/test';

const baseURL = process.env.BETTER_AUTH_URL || 'http://127.0.0.1:3000';
export default defineConfig({
  testDir: './tests/browser', workers: 1, retries: 0, timeout: 45000,
  use: { baseURL, browserName: 'chromium', trace: 'retain-on-failure' },
  webServer: { command: 'npm run start -- --hostname 127.0.0.1', url: baseURL + '/api/health', reuseExistingServer: !process.env.CI, timeout: 90000 }
});
