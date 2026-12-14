"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expect = exports.LOGGED_OUT = exports.test = void 0;
const test_1 = require("@playwright/test");
Object.defineProperty(exports, "expect", { enumerable: true, get: function () { return test_1.expect; } });
const DashboardPage_1 = require("@pages/DashboardPage");
const LoginPage_1 = require("@pages/LoginPage");
const EditUserPage_1 = require("@pages/admin/EditUserPage");
const UserManagementPage_1 = require("@pages/admin/UserManagementPage");
const AddEmployeePage_1 = require("@pages/pim/AddEmployeePage");
const EmployeeListPage_1 = require("@pages/pim/EmployeeListPage");
const PersonalDetailsPage_1 = require("@pages/pim/PersonalDetailsPage");
const apiClient_1 = require("@utils/apiClient");
/**
 * Project-wide `test`: page objects are injected as fixtures so specs never
 * construct them, and adding a page is a one-line change here.
 */
exports.test = test_1.test.extend({
    loginPage: async ({ page }, use) => use(new LoginPage_1.LoginPage(page)),
    dashboardPage: async ({ page }, use) => use(new DashboardPage_1.DashboardPage(page)),
    employeeListPage: async ({ page }, use) => use(new EmployeeListPage_1.EmployeeListPage(page)),
    addEmployeePage: async ({ page }, use) => use(new AddEmployeePage_1.AddEmployeePage(page)),
    personalDetailsPage: async ({ page }, use) => use(new PersonalDetailsPage_1.PersonalDetailsPage(page)),
    userManagementPage: async ({ page }, use) => use(new UserManagementPage_1.UserManagementPage(page)),
    editUserPage: async ({ page }, use) => use(new EditUserPage_1.EditUserPage(page)),
    api: async ({ page }, use) => use(new apiClient_1.OrangeHrmApi(page.request)),
});
/** Use inside a describe to run its tests logged out. */
exports.LOGGED_OUT = { cookies: [], origins: [] };
//# sourceMappingURL=test.fixtures.js.map