import { expect, Locator, Page, Response } from '@playwright/test';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Base for every page object: navigation plus helpers for OrangeHRM's
 * custom "oxd" widgets, which have no accessible labels wired to inputs.
 */
export abstract class BasePage {
  protected constructor(readonly page: Page) {}

  /** Path relative to BASE_URL that `open()` navigates to. */
  protected abstract readonly path: string;

  async open(): Promise<void> {
    await this.page.goto(this.path);
    await this.waitForLoaders();
  }

  /** The `.oxd-input-group` whose label text is exactly `label`. */
  protected group(label: string, scope: Page | Locator = this.page): Locator {
    return scope
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('label', { hasText: new RegExp(`^\\s*${escapeRegex(label)}\\s*$`) }) });
  }

  protected inputByLabel(label: string, scope?: Page | Locator): Locator {
    return this.group(label, scope).locator('input');
  }

  /** Opens an oxd select (dropdown) by its label and picks an option. */
  protected async selectByLabel(label: string, option: string, scope?: Page | Locator): Promise<void> {
    await this.group(label, scope).locator('.oxd-select-text').click();
    await this.page.locator('.oxd-select-dropdown').getByRole('option', { name: option, exact: true }).click();
    await expect(this.group(label, scope).locator('.oxd-select-text-input')).toHaveText(option);
  }

  protected selectedValue(label: string, scope?: Page | Locator): Locator {
    return this.group(label, scope).locator('.oxd-select-text-input');
  }

  get toast(): Locator {
    return this.page.locator('.oxd-toast');
  }

  async expectToast(message: string): Promise<void> {
    await expect(this.toast.filter({ hasText: message }).first()).toBeVisible();
  }

  get pageHeader(): Locator {
    return this.page.locator('.oxd-topbar-header-breadcrumb');
  }

  /** Waits for OrangeHRM's form loading overlay to disappear. */
  async waitForLoaders(): Promise<void> {
    await expect(this.page.locator('.oxd-form-loader')).toHaveCount(0);
  }

  /** Runs `action` and resolves with the matching API response (more reliable than fixed waits). */
  protected async withApiResponse(
    urlPart: string,
    action: () => Promise<unknown>,
    method = 'GET',
  ): Promise<Response> {
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes(urlPart) && r.request().method() === method),
      action(),
    ]);
    return response;
  }
}
