import { defineConfig, devices } from '@playwright/test';
import { ADMIN_STORAGE_STATE, env } from './config/env.config';

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  timeout: env.timeouts.test,
  expect: { timeout: env.timeouts.expect },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: env.retries,
  workers: env.workers,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html-report', open: 'never' }],
    ['junit', { outputFile: 'reports/junit/results.xml' }],
    ['json', { outputFile: 'reports/json/results.json' }],
  ],

  // Shown at the top of the HTML report.
  metadata: { environment: env.name, baseURL: env.baseURL },

  use: {
    baseURL: env.baseURL,
    headless: env.headless,
    launchOptions: { slowMo: env.slowMo },
    viewport: { width: 1440, height: 900 },
    actionTimeout: env.timeouts.action,
    navigationTimeout: env.timeouts.navigation,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    // Logs in as admin once and saves the session for the other projects.
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, storageState: ADMIN_STORAGE_STATE },
      dependencies: ['setup'],
    },
    // More browsers: copy the block above with devices['Desktop Firefox'] / ['Desktop Safari']
    // and run them with --project=<name>.
  ],
});
