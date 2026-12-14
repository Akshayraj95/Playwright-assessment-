"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardPage = void 0;
const test_1 = require("@playwright/test");
const constants_1 = require("@data/constants");
const BasePage_1 = require("./BasePage");
const SideMenu_1 = require("./components/SideMenu");
const TopBar_1 = require("./components/TopBar");
class DashboardPage extends BasePage_1.BasePage {
    path = constants_1.Route.DASHBOARD;
    menu;
    topBar;
    constructor(page) {
        super(page);
        this.menu = new SideMenu_1.SideMenu(page);
        this.topBar = new TopBar_1.TopBar(page);
    }
    async expectLoaded() {
        await (0, test_1.expect)(this.page).toHaveURL(new RegExp(constants_1.Route.DASHBOARD));
        await (0, test_1.expect)(this.topBar.title).toHaveText('Dashboard');
    }
}
exports.DashboardPage = DashboardPage;
//# sourceMappingURL=DashboardPage.js.map