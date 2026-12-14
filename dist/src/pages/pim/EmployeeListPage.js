"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmployeeListPage = void 0;
const test_1 = require("@playwright/test");
const constants_1 = require("@data/constants");
const BasePage_1 = require("../BasePage");
/** PIM > Employee List: search, open and delete employees. */
class EmployeeListPage extends BasePage_1.BasePage {
    path = constants_1.Route.EMPLOYEE_LIST;
    addButton;
    searchButton;
    rows;
    recordCount;
    constructor(page) {
        super(page);
        this.addButton = page.getByRole('button', { name: 'Add' });
        this.searchButton = page.locator('.oxd-table-filter button[type="submit"]');
        this.rows = page.locator('.oxd-table-body .oxd-table-card');
        this.recordCount = page.locator('.orangehrm-horizontal-padding .oxd-text--span');
    }
    async searchByEmployeeId(employeeId) {
        await this.inputByLabel('Employee Id').fill(employeeId);
        await this.withApiResponse('/api/v2/pim/employees', () => this.searchButton.click());
    }
    /** Row whose Id column equals `employeeId`. */
    row(employeeId) {
        return this.rows.filter({
            has: this.page.locator('.oxd-table-cell').nth(1).filter({ hasText: new RegExp(`^${employeeId}$`) }),
        });
    }
    /** Text of one row's cells: [checkbox, id, first+middle, last, job, status, sub unit, supervisor, actions]. */
    async rowCells(employeeId) {
        return (await this.row(employeeId).locator('.oxd-table-cell').allInnerTexts()).map((t) => t.trim());
    }
    async expectEmployeeListed(employeeId, firstAndMiddle, lastName) {
        await (0, test_1.expect)(this.row(employeeId)).toHaveCount(1);
        const cells = this.row(employeeId).locator('.oxd-table-cell');
        await (0, test_1.expect)(cells.nth(2)).toHaveText(firstAndMiddle);
        await (0, test_1.expect)(cells.nth(3)).toHaveText(lastName);
    }
    async expectNoRecords() {
        await (0, test_1.expect)(this.rows).toHaveCount(0);
        await (0, test_1.expect)(this.page.getByText(constants_1.Message.NO_RECORDS).first()).toBeVisible();
    }
    async deleteEmployee(employeeId) {
        await this.row(employeeId).locator('button:has(i.bi-trash)').click();
        await this.page.getByRole('button', { name: 'Yes, Delete' }).click();
        await this.expectToast(constants_1.Message.DELETED);
    }
}
exports.EmployeeListPage = EmployeeListPage;
//# sourceMappingURL=EmployeeListPage.js.map