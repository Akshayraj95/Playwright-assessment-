"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddEmployeePage = void 0;
const test_1 = require("@playwright/test");
const constants_1 = require("@data/constants");
const BasePage_1 = require("../BasePage");
class AddEmployeePage extends BasePage_1.BasePage {
    path = constants_1.Route.ADD_EMPLOYEE;
    firstName;
    middleName;
    lastName;
    createLoginToggle;
    saveButton;
    constructor(page) {
        super(page);
        this.firstName = page.locator('input[name="firstName"]');
        this.middleName = page.locator('input[name="middleName"]');
        this.lastName = page.locator('input[name="lastName"]');
        this.createLoginToggle = page.locator('.oxd-switch-input');
        this.saveButton = page.locator('button[type="submit"]');
    }
    get employeeIdInput() {
        return this.inputByLabel('Employee Id');
    }
    /**
     * Fills the Add Employee form. With `withLogin` it also creates the
     * employee's system user, which OrangeHRM gives the ESS role.
     * Returns the new employee's internal number (empNumber) from the URL.
     */
    async createEmployee(employee, { withLogin = true } = {}) {
        await this.firstName.fill(employee.firstName);
        await this.middleName.fill(employee.middleName);
        await this.lastName.fill(employee.lastName);
        await this.employeeIdInput.fill(employee.employeeId);
        if (withLogin) {
            await this.createLoginToggle.click();
            await this.inputByLabel('Username').fill(employee.username);
            await this.group('Status').getByText('Enabled', { exact: true }).click();
            await this.inputByLabel('Password').fill(employee.password);
            await this.inputByLabel('Confirm Password').fill(employee.password);
        }
        await this.saveButton.click();
        await this.expectToast(constants_1.Message.SAVED);
        await (0, test_1.expect)(this.page).toHaveURL(/pim\/viewPersonalDetails\/empNumber\/\d+/);
        return this.page.url().match(/empNumber\/(\d+)/)[1];
    }
}
exports.AddEmployeePage = AddEmployeePage;
//# sourceMappingURL=AddEmployeePage.js.map