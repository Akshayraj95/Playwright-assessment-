import { expect, Locator, Page } from '@playwright/test';
import { Message, Route, UserRole } from '@data/constants';
import { BasePage } from '../BasePage';

/** Admin > User Management > Edit User. Reached from UserManagementPage.editUser(). */
export class EditUserPage extends BasePage {
  protected readonly path = Route.SYSTEM_USERS;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.saveButton = page.locator('button[type="submit"]');
  }

  async changeRole(role: UserRole): Promise<void> {
    await this.waitForLoaders();
    // Username is loaded asynchronously; editing before it arrives loses the change.
    await expect(this.inputByLabel('Username')).not.toHaveValue('');
    await this.selectByLabel('User Role', role);
    await this.saveButton.click();
    await this.expectToast(Message.UPDATED);
    await expect(this.page).toHaveURL(new RegExp(Route.SYSTEM_USERS));
  }
}
