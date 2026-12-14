"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserManagementPage = void 0;
const test_1 = require("@playwright/test");
const constants_1 = require("@data/constants");
const BasePage_1 = require("../BasePage");
/** Admin > User Management > Users: system users and their roles. */
class UserManagementPage extends BasePage_1.BasePage {
    path = constants_1.Route.SYSTEM_USERS;
    searchButton;
    rows;
    constructor(page) {
        super(page);
        this.searchButton = page.locator('.oxd-table-filter button[type="submit"]');
        this.rows = page.locator('.oxd-table-body .oxd-table-card');
    }
    async searchByUsername(username) {
        await this.inputByLabel('Username').fill(username);
        await this.withApiResponse('/api/v2/admin/users', () => this.searchButton.click());
    }
    row(username) {
        return this.rows.filter({
            has: this.page.locator('.oxd-table-cell').nth(1).filter({ hasText: new RegExp(`^${username}$`) }),
        });
    }
    /** Columns: [checkbox, username, role, employee name, status, actions]. */
    async expectUser(username, expected) {
        const cells = this.row(username).locator('.oxd-table-cell');
        await (0, test_1.expect)(this.row(username)).toHaveCount(1);
        await (0, test_1.expect)(cells.nth(2)).toHaveText(expected.role);
        await (0, test_1.expect)(cells.nth(3)).toHaveText(expected.employeeName);
        await (0, test_1.expect)(cells.nth(4)).toHaveText(expected.status ?? 'Enabled');
    }
    async editUser(username) {
        await this.row(username).locator('button:has(i.bi-pencil-fill)').click();
        await (0, test_1.expect)(this.page).toHaveURL(/admin\/saveSystemUser\/\d+/);
    }
}
exports.UserManagementPage = UserManagementPage;
//# sourceMappingURL=UserManagementPage.js.map