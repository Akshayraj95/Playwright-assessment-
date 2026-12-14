"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BasePage = void 0;
const test_1 = require("@playwright/test");
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * Base for every page object: navigation plus helpers for OrangeHRM's
 * custom "oxd" widgets, which have no accessible labels wired to inputs.
 */
class BasePage {
    page;
    constructor(page) {
        this.page = page;
    }
    async open() {
        await this.page.goto(this.path);
        await this.waitForLoaders();
    }
    /** The `.oxd-input-group` whose label text is exactly `label`. */
    group(label, scope = this.page) {
        return scope
            .locator('.oxd-input-group')
            .filter({ has: this.page.locator('label', { hasText: new RegExp(`^\\s*${escapeRegex(label)}\\s*$`) }) });
    }
    inputByLabel(label, scope) {
        return this.group(label, scope).locator('input');
    }
    /** Opens an oxd select (dropdown) by its label and picks an option. */
    async selectByLabel(label, option, scope) {
        await this.group(label, scope).locator('.oxd-select-text').click();
        await this.page.locator('.oxd-select-dropdown').getByRole('option', { name: option, exact: true }).click();
        await (0, test_1.expect)(this.group(label, scope).locator('.oxd-select-text-input')).toHaveText(option);
    }
    selectedValue(label, scope) {
        return this.group(label, scope).locator('.oxd-select-text-input');
    }
    get toast() {
        return this.page.locator('.oxd-toast');
    }
    async expectToast(message) {
        await (0, test_1.expect)(this.toast.filter({ hasText: message }).first()).toBeVisible();
    }
    get pageHeader() {
        return this.page.locator('.oxd-topbar-header-breadcrumb');
    }
    /** Waits for OrangeHRM's form loading overlay to disappear. */
    async waitForLoaders() {
        await (0, test_1.expect)(this.page.locator('.oxd-form-loader')).toHaveCount(0);
    }
    /** Runs `action` and resolves with the matching API response (more reliable than fixed waits). */
    async withApiResponse(urlPart, action, method = 'GET') {
        const [response] = await Promise.all([
            this.page.waitForResponse((r) => r.url().includes(urlPart) && r.request().method() === method),
            action(),
        ]);
        return response;
    }
}
exports.BasePage = BasePage;
//# sourceMappingURL=BasePage.js.map