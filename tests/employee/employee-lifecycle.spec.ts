import { ADMIN_STORAGE_STATE } from '@config/env.config';
import { Message, RoleMenu, Route, Tag } from '@data/constants';
import { expect, LOGGED_OUT, test } from '@fixtures/test.fixtures';
import { OrangeHrmApi } from '@utils/apiClient';
import { DataFactory, fullName } from '@utils/dataFactory';
import { logger } from '@utils/logger';

/**
 * Complete employee lifecycle, run in order on one generated employee:
 * create (with login) -> verify -> ESS role checks -> update -> promote to
 * Admin -> verify admin access -> delete -> verify login is revoked.
 *
 * Serial mode: if a step fails the rest are skipped, and a retry reruns the
 * whole chain with fresh data.
 */
test.describe.serial('Employee lifecycle', { tag: [Tag.EMPLOYEE, Tag.E2E] }, () => {
  const employee = DataFactory.employee();
  const update = DataFactory.employeeUpdate();
  let empNumber: string;

  test.beforeAll(() => {
    logger.info(`Lifecycle employee: ${employee.employeeId} / ${employee.username}`);
  });

  // Best-effort cleanup so a failed run leaves no data behind on the shared site.
  test.afterAll(async ({ browser }) => {
    const context = await browser.newContext({ storageState: ADMIN_STORAGE_STATE });
    await new OrangeHrmApi(context.request).safeDeleteEmployeeById(employee.employeeId);
    await context.close();
  });

  test('admin creates an employee with login credentials', { tag: [Tag.SMOKE] }, async ({ addEmployeePage }) => {
    await addEmployeePage.open();
    empNumber = await addEmployeePage.createEmployee(employee, { withLogin: true });
    expect(empNumber).toMatch(/^\d+$/);
  });

  test('new employee is listed in PIM with the entered details', { tag: [Tag.REGRESSION] }, async ({
    employeeListPage,
    personalDetailsPage,
  }) => {
    await employeeListPage.open();
    await employeeListPage.searchByEmployeeId(employee.employeeId);
    await employeeListPage.expectEmployeeListed(
      employee.employeeId,
      `${employee.firstName} ${employee.middleName}`,
      employee.lastName,
    );

    await personalDetailsPage.openFor(empNumber);
    await expect(personalDetailsPage.employeeNameHeading).toHaveText(fullName(employee));
    await expect(personalDetailsPage.employeeId).toHaveValue(employee.employeeId);
  });

  test('system user is created with the ESS role', { tag: [Tag.RBAC, Tag.REGRESSION] }, async ({
    userManagementPage,
  }) => {
    await userManagementPage.open();
    await userManagementPage.searchByUsername(employee.username);
    await userManagementPage.expectUser(employee.username, { role: 'ESS', employeeName: fullName(employee) });
  });

  test.describe('as the ESS user', () => {
    test.use({ storageState: LOGGED_OUT });

    test('ESS user sees only self-service modules', { tag: [Tag.RBAC, Tag.SMOKE] }, async ({
      loginPage,
      dashboardPage,
    }) => {
      await loginPage.open();
      await loginPage.loginSuccessfully(employee.username, employee.password);
      await dashboardPage.expectLoaded();
      await expect(dashboardPage.topBar.userName).toHaveText(fullName(employee));

      const modules = await dashboardPage.menu.moduleNames();
      expect(modules).toEqual(expect.arrayContaining(RoleMenu.ESS.visible));
      for (const hidden of RoleMenu.ESS.hidden) {
        expect(modules, `ESS must not see "${hidden}"`).not.toContain(hidden);
      }
    });

    test('ESS user can view own record under My Info', { tag: [Tag.RBAC, Tag.REGRESSION] }, async ({
      loginPage,
      dashboardPage,
      personalDetailsPage,
    }) => {
      await loginPage.open();
      await loginPage.loginSuccessfully(employee.username, employee.password);
      await dashboardPage.menu.navigateTo('My Info');
      await personalDetailsPage.waitUntilPopulated();
      await expect(personalDetailsPage.firstName).toHaveValue(employee.firstName);
      await expect(personalDetailsPage.lastName).toHaveValue(employee.lastName);
    });
  });

  test('admin updates the employee personal details', { tag: [Tag.REGRESSION] }, async ({
    page,
    personalDetailsPage,
    employeeListPage,
  }) => {
    await personalDetailsPage.openFor(empNumber);
    await personalDetailsPage.updateDetails(update);

    // Values must survive a reload, i.e. they were persisted, not just typed.
    await page.reload();
    await personalDetailsPage.waitUntilPopulated();
    await personalDetailsPage.expectDetails({ ...update, firstName: employee.firstName, employeeId: employee.employeeId });

    await employeeListPage.open();
    await employeeListPage.searchByEmployeeId(employee.employeeId);
    await employeeListPage.expectEmployeeListed(
      employee.employeeId,
      `${employee.firstName} ${update.middleName}`,
      update.lastName,
    );
  });

  test('admin promotes the user to the Admin role', { tag: [Tag.RBAC, Tag.REGRESSION] }, async ({
    userManagementPage,
    editUserPage,
  }) => {
    await userManagementPage.open();
    await userManagementPage.searchByUsername(employee.username);
    await userManagementPage.editUser(employee.username);
    await editUserPage.changeRole('Admin');

    await userManagementPage.searchByUsername(employee.username);
    await userManagementPage.expectUser(employee.username, {
      role: 'Admin',
      employeeName: `${employee.firstName} ${update.lastName}`,
    });
  });

  test.describe('as the promoted user', () => {
    test.use({ storageState: LOGGED_OUT });

    test('promoted user now has administrative modules', { tag: [Tag.RBAC, Tag.REGRESSION] }, async ({
      loginPage,
      dashboardPage,
      userManagementPage,
    }) => {
      await loginPage.open();
      await loginPage.loginSuccessfully(employee.username, employee.password);
      const modules = await dashboardPage.menu.moduleNames();
      expect(modules).toEqual(expect.arrayContaining(['Admin', 'PIM']));

      await dashboardPage.menu.navigateTo('Admin');
      await expect(userManagementPage.page).toHaveURL(new RegExp(Route.SYSTEM_USERS));
    });
  });

  test('admin deletes the employee', { tag: [Tag.SMOKE] }, async ({ employeeListPage }) => {
    await employeeListPage.open();
    await employeeListPage.searchByEmployeeId(employee.employeeId);
    await employeeListPage.deleteEmployee(employee.employeeId);

    await employeeListPage.searchByEmployeeId(employee.employeeId);
    await employeeListPage.expectNoRecords();
  });

  test.describe('after deletion', () => {
    test.use({ storageState: LOGGED_OUT });

    test('deleted employee can no longer log in', { tag: [Tag.RBAC, Tag.NEGATIVE, Tag.REGRESSION] }, async ({
      loginPage,
    }) => {
      await loginPage.open();
      await loginPage.login(employee.username, employee.password);
      await expect(loginPage.errorAlert).toHaveText(Message.INVALID_CREDENTIALS);
    });
  });
});
