"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const env_config_1 = require("@config/env.config");
const constants_1 = require("@data/constants");
const test_fixtures_1 = require("@fixtures/test.fixtures");
test_fixtures_1.test.describe('Authentication', { tag: constants_1.Tag.AUTH }, () => {
    test_fixtures_1.test.use({ storageState: test_fixtures_1.LOGGED_OUT });
    test_fixtures_1.test.beforeEach(async ({ loginPage }) => {
        await loginPage.open();
    });
    (0, test_fixtures_1.test)('admin can log in with valid credentials', { tag: [constants_1.Tag.SMOKE, constants_1.Tag.REGRESSION] }, async ({ loginPage, dashboardPage, }) => {
        await loginPage.loginSuccessfully(env_config_1.env.admin.username, env_config_1.env.admin.password);
        await dashboardPage.expectLoaded();
        await (0, test_fixtures_1.expect)(dashboardPage.topBar.userName).toBeVisible();
    });
    (0, test_fixtures_1.test)('admin sees every administrative module', { tag: [constants_1.Tag.RBAC, constants_1.Tag.REGRESSION] }, async ({ loginPage, dashboardPage, }) => {
        await loginPage.loginSuccessfully(env_config_1.env.admin.username, env_config_1.env.admin.password);
        const modules = await dashboardPage.menu.moduleNames();
        (0, test_fixtures_1.expect)(modules).toEqual(test_fixtures_1.expect.arrayContaining(constants_1.RoleMenu.Admin.visible));
    });
    (0, test_fixtures_1.test)('login fails with an invalid password', { tag: [constants_1.Tag.REGRESSION, constants_1.Tag.NEGATIVE] }, async ({ loginPage }) => {
        await loginPage.login(env_config_1.env.admin.username, 'wrong-password');
        await (0, test_fixtures_1.expect)(loginPage.errorAlert).toHaveText(constants_1.Message.INVALID_CREDENTIALS);
        await loginPage.expectOnLoginPage();
    });
    (0, test_fixtures_1.test)('login fails for an unknown user', { tag: [constants_1.Tag.REGRESSION, constants_1.Tag.NEGATIVE] }, async ({ loginPage }) => {
        await loginPage.login(`nobody_${Date.now()}`, 'whatever123');
        await (0, test_fixtures_1.expect)(loginPage.errorAlert).toHaveText(constants_1.Message.INVALID_CREDENTIALS);
    });
    (0, test_fixtures_1.test)('empty credentials show required-field errors', { tag: [constants_1.Tag.REGRESSION, constants_1.Tag.NEGATIVE] }, async ({ loginPage, }) => {
        await loginPage.loginButton.click();
        await (0, test_fixtures_1.expect)(loginPage.fieldErrors).toHaveCount(2);
        await (0, test_fixtures_1.expect)(loginPage.fieldErrors).toHaveText([constants_1.Message.REQUIRED, constants_1.Message.REQUIRED]);
    });
    (0, test_fixtures_1.test)('logout ends the session', { tag: [constants_1.Tag.SMOKE, constants_1.Tag.REGRESSION] }, async ({ loginPage, dashboardPage, page }) => {
        await loginPage.loginSuccessfully(env_config_1.env.admin.username, env_config_1.env.admin.password);
        await dashboardPage.topBar.logout();
        await loginPage.expectOnLoginPage();
        // The old session must not grant access any more.
        await page.goto(constants_1.Route.DASHBOARD);
        await loginPage.expectOnLoginPage();
    });
    (0, test_fixtures_1.test)('protected pages redirect to login when not authenticated', { tag: [constants_1.Tag.REGRESSION, constants_1.Tag.NEGATIVE] }, async ({ page, loginPage, }) => {
        await page.goto(constants_1.Route.EMPLOYEE_LIST);
        await loginPage.expectOnLoginPage();
    });
});
//# sourceMappingURL=login.spec.js.map