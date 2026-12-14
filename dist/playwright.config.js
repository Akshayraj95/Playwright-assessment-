"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const env_config_1 = require("./config/env.config");
exports.default = (0, test_1.defineConfig)({
    testDir: './tests',
    outputDir: './test-results',
    timeout: env_config_1.env.timeouts.test,
    expect: { timeout: env_config_1.env.timeouts.expect },
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: env_config_1.env.retries,
    workers: env_config_1.env.workers,
    reporter: [
        ['list'],
        ['html', { outputFolder: 'reports/html-report', open: 'never' }],
        ['junit', { outputFile: 'reports/junit/results.xml' }],
        ['json', { outputFile: 'reports/json/results.json' }],
    ],
    // Shown at the top of the HTML report.
    metadata: { environment: env_config_1.env.name, baseURL: env_config_1.env.baseURL },
    use: {
        baseURL: env_config_1.env.baseURL,
        headless: env_config_1.env.headless,
        launchOptions: { slowMo: env_config_1.env.slowMo },
        viewport: { width: 1440, height: 900 },
        actionTimeout: env_config_1.env.timeouts.action,
        navigationTimeout: env_config_1.env.timeouts.navigation,
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'retain-on-failure',
    },
    projects: [
        // Logs in as admin once and saves the session for the other projects.
        { name: 'setup', testMatch: /.*\.setup\.ts/ },
        {
            name: 'chromium',
            use: { ...test_1.devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, storageState: env_config_1.ADMIN_STORAGE_STATE },
            dependencies: ['setup'],
        },
        // More browsers: copy the block above with devices['Desktop Firefox'] / ['Desktop Safari']
        // and run them with --project=<name>.
    ],
});
//# sourceMappingURL=playwright.config.js.map