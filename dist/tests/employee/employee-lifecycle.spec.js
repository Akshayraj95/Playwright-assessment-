"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const env_config_1 = require("@config/env.config");
const constants_1 = require("@data/constants");
const test_fixtures_1 = require("@fixtures/test.fixtures");
const apiClient_1 = require("@utils/apiClient");
const dataFactory_1 = require("@utils/dataFactory");
const logger_1 = require("@utils/logger");
/**
 * Complete employee lifecycle, run in order on one generated employee:
 * create (with login) -> verify -> ESS role checks -> update -> promote to
 * Admin -> verify admin access -> delete -> verify login is revoked.
 *
 * Serial mode: if a step fails the rest are skipped, and a retry reruns the
 * whole chain with fresh data.
 */
test_fixtures_1.test.describe.serial('Employee lifecycle', { tag: [constants_1.Tag.EMPLOYEE, constants_1.Tag.E2E] }, () => {
    const employee = dataFactory_1.DataFactory.employee();
    const update = dataFactory_1.DataFactory.employeeUpdate();
    let empNumber;
    test_fixtures_1.test.beforeAll(() => {
        logger_1.logger.info(`Lifecycle employee: ${employee.employeeId} / ${employee.username}`);
    });
    // Best-effort cleanup so a failed run leaves no data behind on the shared site.
    test_fixtures_1.test.afterAll(async ({ browser }) => {
        const context = await browser.newContext({ storageState: env_config_1.ADMIN_STORAGE_STATE });
        await new apiClient_1.OrangeHrmApi(context.request).safeDeleteEmployeeById(employee.employeeId);
        await context.close();
    });
    (0, test_fixtures_1.test)('admin creates an employee with login credentials', { tag: [constants_1.Tag.SMOKE] }, async ({ addEmployeePage }) => {
        await addEmployeePage.open();
        empNumber = await addEmployeePage.createEmployee(employee, { withLogin: true });
        (0, test_fixtures_1.expect)(empNumber).toMatch(/^\d+$/);
    });
    (0, test_fixtures_1.test)('new employee is listed in PIM with the entered details', { tag: [constants_1.Tag.REGRESSION] }, async ({ employeeListPage, personalDetailsPage, }) => {
        await employeeListPage.open();
        await employeeListPage.searchByEmployeeId(employee.employeeId);
        await employeeListPage.expectEmployeeListed(employee.employeeId, `${employee.firstName} ${employee.middleName}`, employee.lastName);
        await personalDetailsPage.openFor(empNumber);
        await (0, test_fixtures_1.expect)(personalDetailsPage.employeeNameHeading).toHaveText((0, dataFactory_1.fullName)(employee));
        await (0, test_fixtures_1.expect)(personalDetailsPage.employeeId).toHaveValue(employee.employeeId);
    });
    (0, test_fixtures_1.test)('system user is created with the ESS role', { tag: [constants_1.Tag.RBAC, constants_1.Tag.REGRESSION] }, async ({ userManagementPage, }) => {
        await userManagementPage.open();
        await userManagementPage.searchByUsername(employee.username);
        await userManagementPage.expectUser(employee.username, { role: 'ESS', employeeName: (0, dataFactory_1.fullName)(employee) });
    });
    test_fixtures_1.test.describe('as the ESS user', () => {
        test_fixtures_1.test.use({ storageState: test_fixtures_1.LOGGED_OUT });
        (0, test_fixtures_1.test)('ESS user sees only self-service modules', { tag: [constants_1.Tag.RBAC, constants_1.Tag.SMOKE] }, async ({ loginPage, dashboardPage, }) => {
            await loginPage.open();
            await loginPage.loginSuccessfully(employee.username, employee.password);
            await dashboardPage.expectLoaded();
            await (0, test_fixtures_1.expect)(dashboardPage.topBar.userName).toHaveText((0, dataFactory_1.fullName)(employee));
            const modules = await dashboardPage.menu.moduleNames();
            (0, test_fixtures_1.expect)(modules).toEqual(test_fixtures_1.expect.arrayContaining(constants_1.RoleMenu.ESS.visible));
            for (const hidden of constants_1.RoleMenu.ESS.hidden) {
                (0, test_fixtures_1.expect)(modules, `ESS must not see "${hidden}"`).not.toContain(hidden);
            }
        });
        (0, test_fixtures_1.test)('ESS user can view own record under My Info', { tag: [constants_1.Tag.RBAC, constants_1.Tag.REGRESSION] }, async ({ loginPage, dashboardPage, personalDetailsPage, }) => {
            await loginPage.open();
            await loginPage.loginSuccessfully(employee.username, employee.password);
            await dashboardPage.menu.navigateTo('My Info');
            await personalDetailsPage.waitUntilPopulated();
            await (0, test_fixtures_1.expect)(personalDetailsPage.firstName).toHaveValue(employee.firstName);
            await (0, test_fixtures_1.expect)(personalDetailsPage.lastName).toHaveValue(employee.lastName);
        });
    });
    (0, test_fixtures_1.test)('admin updates the employee personal details', { tag: [constants_1.Tag.REGRESSION] }, async ({ page, personalDetailsPage, employeeListPage, }) => {
        await personalDetailsPage.openFor(empNumber);
        await personalDetailsPage.updateDetails(update);
        // Values must survive a reload, i.e. they were persisted, not just typed.
        await page.reload();
        await personalDetailsPage.waitUntilPopulated();
        await personalDetailsPage.expectDetails({ ...update, firstName: employee.firstName, employeeId: employee.employeeId });
        await employeeListPage.open();
        await employeeListPage.searchByEmployeeId(employee.employeeId);
        await employeeListPage.expectEmployeeListed(employee.employeeId, `${employee.firstName} ${update.middleName}`, update.lastName);
    });
    (0, test_fixtures_1.test)('admin promotes the user to the Admin role', { tag: [constants_1.Tag.RBAC, constants_1.Tag.REGRESSION] }, async ({ userManagementPage, editUserPage, }) => {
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
    test_fixtures_1.test.describe('as the promoted user', () => {
        test_fixtures_1.test.use({ storageState: test_fixtures_1.LOGGED_OUT });
        (0, test_fixtures_1.test)('promoted user now has administrative modules', { tag: [constants_1.Tag.RBAC, constants_1.Tag.REGRESSION] }, async ({ loginPage, dashboardPage, userManagementPage, }) => {
            await loginPage.open();
            await loginPage.loginSuccessfully(employee.username, employee.password);
            const modules = await dashboardPage.menu.moduleNames();
            (0, test_fixtures_1.expect)(modules).toEqual(test_fixtures_1.expect.arrayContaining(['Admin', 'PIM']));
            await dashboardPage.menu.navigateTo('Admin');
            await (0, test_fixtures_1.expect)(userManagementPage.page).toHaveURL(new RegExp(constants_1.Route.SYSTEM_USERS));
        });
    });
    (0, test_fixtures_1.test)('admin deletes the employee', { tag: [constants_1.Tag.SMOKE] }, async ({ employeeListPage }) => {
        await employeeListPage.open();
        await employeeListPage.searchByEmployeeId(employee.employeeId);
        await employeeListPage.deleteEmployee(employee.employeeId);
        await employeeListPage.searchByEmployeeId(employee.employeeId);
        await employeeListPage.expectNoRecords();
    });
    test_fixtures_1.test.describe('after deletion', () => {
        test_fixtures_1.test.use({ storageState: test_fixtures_1.LOGGED_OUT });
        (0, test_fixtures_1.test)('deleted employee can no longer log in', { tag: [constants_1.Tag.RBAC, constants_1.Tag.NEGATIVE, constants_1.Tag.REGRESSION] }, async ({ loginPage, }) => {
            await loginPage.open();
            await loginPage.login(employee.username, employee.password);
            await (0, test_fixtures_1.expect)(loginPage.errorAlert).toHaveText(constants_1.Message.INVALID_CREDENTIALS);
        });
    });
});
//# sourceMappingURL=employee-lifecycle.spec.js.map