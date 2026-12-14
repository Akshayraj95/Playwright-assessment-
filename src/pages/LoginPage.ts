import { expect, Locator, Page } from '@playwright/test';
import { Route } from '@data/constants';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  protected readonly path = Route.LOGIN;

  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly errorAlert: Locator;
  readonly fieldErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.locator('input[name="username"]');
    this.password = page.locator('input[name="password"]');
    this.loginButton = page.locator('button[type="submit"]');
    this.errorAlert = page.locator('.oxd-alert-content-text');
    this.fieldErrors = page.locator('.oxd-input-field-error-message');
  }

  async open(): Promise<void> {
    await this.page.goto(this.path);
    await expect(this.username).toBeVisible();
  }

  async login(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  /** Logs in and waits until the dashboard has loaded. */
  async loginSuccessfully(username: string, password: string): Promise<void> {
    await this.login(username, password);
    await expect(this.page).toHaveURL(new RegExp(Route.DASHBOARD));
  }

  async expectOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(Route.LOGIN));
    await expect(this.loginButton).toBeVisible();
  }
}
