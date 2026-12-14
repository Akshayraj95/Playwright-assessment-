"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginPage = void 0;
const test_1 = require("@playwright/test");
const constants_1 = require("@data/constants");
const BasePage_1 = require("./BasePage");
class LoginPage extends BasePage_1.BasePage {
    path = constants_1.Route.LOGIN;
    username;
    password;
    loginButton;
    errorAlert;
    fieldErrors;
    constructor(page) {
        super(page);
        this.username = page.locator('input[name="username"]');
        this.password = page.locator('input[name="password"]');
        this.loginButton = page.locator('button[type="submit"]');
        this.errorAlert = page.locator('.oxd-alert-content-text');
        this.fieldErrors = page.locator('.oxd-input-field-error-message');
    }
    async open() {
        await this.page.goto(this.path);
        await (0, test_1.expect)(this.username).toBeVisible();
    }
    async login(username, password) {
        await this.username.fill(username);
        await this.password.fill(password);
        await this.loginButton.click();
    }
    /** Logs in and waits until the dashboard has loaded. */
    async loginSuccessfully(username, password) {
        await this.login(username, password);
        await (0, test_1.expect)(this.page).toHaveURL(new RegExp(constants_1.Route.DASHBOARD));
    }
    async expectOnLoginPage() {
        await (0, test_1.expect)(this.page).toHaveURL(new RegExp(constants_1.Route.LOGIN));
        await (0, test_1.expect)(this.loginButton).toBeVisible();
    }
}
exports.LoginPage = LoginPage;
//# sourceMappingURL=LoginPage.js.map