"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PersonalDetailsPage = void 0;
const test_1 = require("@playwright/test");
const constants_1 = require("@data/constants");
const BasePage_1 = require("../BasePage");
/** PIM > Employee > Personal Details (also what an ESS user sees as "My Info"). */
class PersonalDetailsPage extends BasePage_1.BasePage {
    path = constants_1.Route.EMPLOYEE_LIST;
    form;
    firstName;
    middleName;
    lastName;
    saveButton;
    employeeNameHeading;
    constructor(page) {
        super(page);
        // The page has two forms (personal details, custom fields); the first is ours.
        this.form = page.locator('.orangehrm-edit-employee-content form').first();
        this.firstName = this.form.locator('input[name="firstName"]');
        this.middleName = this.form.locator('input[name="middleName"]');
        this.lastName = this.form.locator('input[name="lastName"]');
        this.saveButton = this.form.locator('button[type="submit"]');
        this.employeeNameHeading = page.locator('.orangehrm-edit-employee-name h6');
    }
    async openFor(empNumber) {
        this.path = constants_1.Route.PERSONAL_DETAILS(empNumber);
        await this.open();
        await this.waitUntilPopulated();
    }
    /** The form renders empty first and is filled by an API call. */
    async waitUntilPopulated() {
        await this.waitForLoaders();
        await (0, test_1.expect)(this.firstName).not.toHaveValue('');
    }
    get employeeId() {
        return this.inputByLabel('Employee Id', this.form);
    }
    get otherId() {
        return this.inputByLabel('Other Id', this.form);
    }
    get driversLicense() {
        return this.inputByLabel("Driver's License Number", this.form);
    }
    get nationality() {
        return this.selectedValue('Nationality', this.form);
    }
    get maritalStatus() {
        return this.selectedValue('Marital Status', this.form);
    }
    async updateDetails(update) {
        await this.waitUntilPopulated();
        await this.middleName.fill(update.middleName);
        await this.lastName.fill(update.lastName);
        await this.otherId.fill(update.otherId);
        await this.driversLicense.fill(update.driversLicense);
        await this.selectByLabel('Nationality', update.nationality, this.form);
        await this.selectByLabel('Marital Status', update.maritalStatus, this.form);
        await this.saveButton.click();
        await this.expectToast(constants_1.Message.UPDATED);
    }
    async expectDetails(update) {
        await (0, test_1.expect)(this.firstName).toHaveValue(update.firstName);
        await (0, test_1.expect)(this.middleName).toHaveValue(update.middleName);
        await (0, test_1.expect)(this.lastName).toHaveValue(update.lastName);
        await (0, test_1.expect)(this.employeeId).toHaveValue(update.employeeId);
        await (0, test_1.expect)(this.otherId).toHaveValue(update.otherId);
        await (0, test_1.expect)(this.driversLicense).toHaveValue(update.driversLicense);
        await (0, test_1.expect)(this.nationality).toHaveText(update.nationality);
        await (0, test_1.expect)(this.maritalStatus).toHaveText(update.maritalStatus);
    }
}
exports.PersonalDetailsPage = PersonalDetailsPage;
//# sourceMappingURL=PersonalDetailsPage.js.map