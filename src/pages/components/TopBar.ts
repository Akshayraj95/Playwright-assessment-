import { Locator, Page } from '@playwright/test';

/** Header bar: breadcrumb title and the logged-in user's dropdown. */
export class TopBar {
  readonly title: Locator;
  readonly userName: Locator;
  private readonly userDropdown: Locator;

  constructor(private readonly page: Page) {
    this.title = page.locator('.oxd-topbar-header-breadcrumb h6').first();
    this.userName = page.locator('.oxd-userdropdown-name');
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
  }

  async logout(): Promise<void> {
    await this.userDropdown.click();
    await this.page.getByRole('menuitem', { name: 'Logout' }).click();
  }
}
