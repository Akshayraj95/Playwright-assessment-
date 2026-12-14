"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EditUserPage = void 0;
const test_1 = require("@playwright/test");
const constants_1 = require("@data/constants");
const BasePage_1 = require("../BasePage");
/** Admin > User Management > Edit User. Reached from UserManagementPage.editUser(). */
class EditUserPage extends BasePage_1.BasePage {
    path = constants_1.Route.SYSTEM_USERS;
    saveButton;
    constructor(page) {
        super(page);
        this.saveButton = page.locator('button[type="submit"]');
    }
    async changeRole(role) {
        await this.waitForLoaders();
        // Username is loaded asynchronously; editing before it arrives loses the change.
        await (0, test_1.expect)(this.inputByLabel('Username')).not.toHaveValue('');
        await this.selectByLabel('User Role', role);
        await this.saveButton.click();
        await this.expectToast(constants_1.Message.UPDATED);
        await (0, test_1.expect)(this.page).toHaveURL(new RegExp(constants_1.Route.SYSTEM_USERS));
    }
}
exports.EditUserPage = EditUserPage;
//# sourceMappingURL=EditUserPage.js.map