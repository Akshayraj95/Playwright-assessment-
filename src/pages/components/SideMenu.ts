import { Locator, Page } from '@playwright/test';

/** Left navigation menu shown on every authenticated page. */
export class SideMenu {
  readonly items: Locator;

  constructor(private readonly page: Page) {
    this.items = page.locator('.oxd-main-menu .oxd-main-menu-item--name');
  }

  async moduleNames(): Promise<string[]> {
    await this.items.first().waitFor();
    return (await this.items.allInnerTexts()).map((t) => t.trim());
  }

  item(name: string): Locator {
    return this.page.locator('.oxd-main-menu-item').filter({ hasText: new RegExp(`^${name}$`) });
  }

  async navigateTo(name: string): Promise<void> {
    await this.item(name).click();
  }
}
