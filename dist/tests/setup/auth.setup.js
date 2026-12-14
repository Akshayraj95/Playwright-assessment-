"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const env_config_1 = require("@config/env.config");
const DashboardPage_1 = require("@pages/DashboardPage");
const LoginPage_1 = require("@pages/LoginPage");
const logger_1 = require("@utils/logger");
/**
 * Logs in once as admin and saves the session; the "chromium" project
 * depends on this and starts every test already authenticated.
 */
(0, test_1.test)('authenticate as admin', async ({ page }) => {
    logger_1.logger.info(`Authenticating admin on ${env_config_1.env.name} (${env_config_1.env.baseURL})`);
    const loginPage = new LoginPage_1.LoginPage(page);
    await loginPage.open();
    await loginPage.loginSuccessfully(env_config_1.env.admin.username, env_config_1.env.admin.password);
    await new DashboardPage_1.DashboardPage(page).expectLoaded();
    await page.context().storageState({ path: env_config_1.ADMIN_STORAGE_STATE });
});
//# sourceMappingURL=auth.setup.js.map