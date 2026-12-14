"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TopBar = void 0;
/** Header bar: breadcrumb title and the logged-in user's dropdown. */
class TopBar {
    page;
    title;
    userName;
    userDropdown;
    constructor(page) {
        this.page = page;
        this.title = page.locator('.oxd-topbar-header-breadcrumb h6').first();
        this.userName = page.locator('.oxd-userdropdown-name');
        this.userDropdown = page.locator('.oxd-userdropdown-tab');
    }
    async logout() {
        await this.userDropdown.click();
        await this.page.getByRole('menuitem', { name: 'Logout' }).click();
    }
}
exports.TopBar = TopBar;
//# sourceMappingURL=TopBar.js.map