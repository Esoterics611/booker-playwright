import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

const isCI = Boolean(process.env.CI);

// Tests that need a browser. They run once in each browser project.
const browserTests = /tests\/(ui|network)\/.*\.spec\.ts/;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  // Off locally, so a flaky test is noticed while it is being written.
  retries: isCI ? 2 : 0,
  // Each CI shard writes a blob, and the workflow merges the blobs into one HTML report.
  reporter: isCI ? [['list'], ['blob']] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: env.baseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // The app's calendars depend on the browser's time zone.
    timezoneId: 'UTC',
  },
  projects: [
    // Logs in once and saves the session. The other projects start when it has passed.
    { name: 'setup', testMatch: /tests\/setup\/.*\.setup\.ts/ },
    { name: 'api', testMatch: /tests\/api\/.*\.spec\.ts/, dependencies: ['setup'] },
    { name: 'chromium', testMatch: browserTests, dependencies: ['setup'], use: devices['Desktop Chrome'] },
    { name: 'firefox', testMatch: browserTests, dependencies: ['setup'], use: devices['Desktop Firefox'] },
    { name: 'mobile-chrome', testMatch: browserTests, dependencies: ['setup'], use: devices['Pixel 7'] },
  ],
});
