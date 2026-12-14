import { env } from '@config/env.config';
import { Message, RoleMenu, Route, Tag } from '@data/constants';
import { expect, LOGGED_OUT, test } from '@fixtures/test.fixtures';

test.describe('Authentication', { tag: Tag.AUTH }, () => {
  test.use({ storageState: LOGGED_OUT });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('admin can log in with valid credentials', { tag: [Tag.SMOKE, Tag.REGRESSION] }, async ({
    loginPage,
    dashboardPage,
  }) => {
    await loginPage.loginSuccessfully(env.admin.username, env.admin.password);
    await dashboardPage.expectLoaded();
    await expect(dashboardPage.topBar.userName).toBeVisible();
  });

  test('admin sees every administrative module', { tag: [Tag.RBAC, Tag.REGRESSION] }, async ({
    loginPage,
    dashboardPage,
  }) => {
    await loginPage.loginSuccessfully(env.admin.username, env.admin.password);
    const modules = await dashboardPage.menu.moduleNames();
    expect(modules).toEqual(expect.arrayContaining(RoleMenu.Admin.visible));
  });

  test('login fails with an invalid password', { tag: [Tag.REGRESSION, Tag.NEGATIVE] }, async ({ loginPage }) => {
    await loginPage.login(env.admin.username, 'wrong-password');
    await expect(loginPage.errorAlert).toHaveText(Message.INVALID_CREDENTIALS);
    await loginPage.expectOnLoginPage();
  });

  test('login fails for an unknown user', { tag: [Tag.REGRESSION, Tag.NEGATIVE] }, async ({ loginPage }) => {
    await loginPage.login(`nobody_${Date.now()}`, 'whatever123');
    await expect(loginPage.errorAlert).toHaveText(Message.INVALID_CREDENTIALS);
  });

  test('empty credentials show required-field errors', { tag: [Tag.REGRESSION, Tag.NEGATIVE] }, async ({
    loginPage,
  }) => {
    await loginPage.loginButton.click();
    await expect(loginPage.fieldErrors).toHaveCount(2);
    await expect(loginPage.fieldErrors).toHaveText([Message.REQUIRED, Message.REQUIRED]);
  });

  test('logout ends the session', { tag: [Tag.SMOKE, Tag.REGRESSION] }, async ({ loginPage, dashboardPage, page }) => {
    await loginPage.loginSuccessfully(env.admin.username, env.admin.password);
    await dashboardPage.topBar.logout();
    await loginPage.expectOnLoginPage();

    // The old session must not grant access any more.
    await page.goto(Route.DASHBOARD);
    await loginPage.expectOnLoginPage();
  });

  test('protected pages redirect to login when not authenticated', { tag: [Tag.REGRESSION, Tag.NEGATIVE] }, async ({
    page,
    loginPage,
  }) => {
    await page.goto(Route.EMPLOYEE_LIST);
    await loginPage.expectOnLoginPage();
  });
});
