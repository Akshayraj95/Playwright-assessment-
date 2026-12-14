"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SideMenu = void 0;
/** Left navigation menu shown on every authenticated page. */
class SideMenu {
    page;
    items;
    constructor(page) {
        this.page = page;
        this.items = page.locator('.oxd-main-menu .oxd-main-menu-item--name');
    }
    async moduleNames() {
        await this.items.first().waitFor();
        return (await this.items.allInnerTexts()).map((t) => t.trim());
    }
    item(name) {
        return this.page.locator('.oxd-main-menu-item').filter({ hasText: new RegExp(`^${name}$`) });
    }
    async navigateTo(name) {
        await this.item(name).click();
    }
}
exports.SideMenu = SideMenu;
//# sourceMappingURL=SideMenu.js.map