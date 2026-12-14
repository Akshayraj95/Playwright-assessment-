import { test as base, expect } from '@playwright/test';
import { DashboardPage } from '@pages/DashboardPage';
import { LoginPage } from '@pages/LoginPage';
import { EditUserPage } from '@pages/admin/EditUserPage';
import { UserManagementPage } from '@pages/admin/UserManagementPage';
import { AddEmployeePage } from '@pages/pim/AddEmployeePage';
import { EmployeeListPage } from '@pages/pim/EmployeeListPage';
import { PersonalDetailsPage } from '@pages/pim/PersonalDetailsPage';
import { OrangeHrmApi } from '@utils/apiClient';

type PageFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  employeeListPage: EmployeeListPage;
  addEmployeePage: AddEmployeePage;
  personalDetailsPage: PersonalDetailsPage;
  userManagementPage: UserManagementPage;
  editUserPage: EditUserPage;
  /** API client sharing the browser context's session (admin by default). */
  api: OrangeHrmApi;
};

/**
 * Project-wide `test`: page objects are injected as fixtures so specs never
 * construct them, and adding a page is a one-line change here.
 */
export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  employeeListPage: async ({ page }, use) => use(new EmployeeListPage(page)),
  addEmployeePage: async ({ page }, use) => use(new AddEmployeePage(page)),
  personalDetailsPage: async ({ page }, use) => use(new PersonalDetailsPage(page)),
  userManagementPage: async ({ page }, use) => use(new UserManagementPage(page)),
  editUserPage: async ({ page }, use) => use(new EditUserPage(page)),
  api: async ({ page }, use) => use(new OrangeHrmApi(page.request)),
});

/** Use inside a describe to run its tests logged out. */
export const LOGGED_OUT = { cookies: [], origins: [] };

export { expect };
