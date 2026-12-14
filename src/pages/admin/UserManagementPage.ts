import { expect, Locator, Page } from '@playwright/test';
import { Route, UserRole } from '@data/constants';
import { BasePage } from '../BasePage';

/** Admin > User Management > Users: system users and their roles. */
export class UserManagementPage extends BasePage {
  protected readonly path = Route.SYSTEM_USERS;

  readonly searchButton: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    super(page);
    this.searchButton = page.locator('.oxd-table-filter button[type="submit"]');
    this.rows = page.locator('.oxd-table-body .oxd-table-card');
  }

  async searchByUsername(username: string): Promise<void> {
    await this.inputByLabel('Username').fill(username);
    await this.withApiResponse('/api/v2/admin/users', () => this.searchButton.click());
  }

  row(username: string): Locator {
    return this.rows.filter({
      has: this.page.locator('.oxd-table-cell').nth(1).filter({ hasText: new RegExp(`^${username}$`) }),
    });
  }

  /** Columns: [checkbox, username, role, employee name, status, actions]. */
  async expectUser(username: string, expected: { role: UserRole; employeeName: string; status?: string }) {
    const cells = this.row(username).locator('.oxd-table-cell');
    await expect(this.row(username)).toHaveCount(1);
    await expect(cells.nth(2)).toHaveText(expected.role);
    await expect(cells.nth(3)).toHaveText(expected.employeeName);
    await expect(cells.nth(4)).toHaveText(expected.status ?? 'Enabled');
  }

  async editUser(username: string): Promise<void> {
    await this.row(username).locator('button:has(i.bi-pencil-fill)').click();
    await expect(this.page).toHaveURL(/admin\/saveSystemUser\/\d+/);
  }
}
