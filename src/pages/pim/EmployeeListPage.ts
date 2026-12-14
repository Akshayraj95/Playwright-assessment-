import { expect, Locator, Page } from '@playwright/test';
import { Message, Route } from '@data/constants';
import { BasePage } from '../BasePage';

/** PIM > Employee List: search, open and delete employees. */
export class EmployeeListPage extends BasePage {
  protected readonly path = Route.EMPLOYEE_LIST;

  readonly addButton: Locator;
  readonly searchButton: Locator;
  readonly rows: Locator;
  readonly recordCount: Locator;

  constructor(page: Page) {
    super(page);
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.searchButton = page.locator('.oxd-table-filter button[type="submit"]');
    this.rows = page.locator('.oxd-table-body .oxd-table-card');
    this.recordCount = page.locator('.orangehrm-horizontal-padding .oxd-text--span');
  }

  async searchByEmployeeId(employeeId: string): Promise<void> {
    await this.inputByLabel('Employee Id').fill(employeeId);
    await this.withApiResponse('/api/v2/pim/employees', () => this.searchButton.click());
  }

  /** Row whose Id column equals `employeeId`. */
  row(employeeId: string): Locator {
    return this.rows.filter({
      has: this.page.locator('.oxd-table-cell').nth(1).filter({ hasText: new RegExp(`^${employeeId}$`) }),
    });
  }

  /** Text of one row's cells: [checkbox, id, first+middle, last, job, status, sub unit, supervisor, actions]. */
  async rowCells(employeeId: string): Promise<string[]> {
    return (await this.row(employeeId).locator('.oxd-table-cell').allInnerTexts()).map((t) => t.trim());
  }

  async expectEmployeeListed(employeeId: string, firstAndMiddle: string, lastName: string): Promise<void> {
    await expect(this.row(employeeId)).toHaveCount(1);
    const cells = this.row(employeeId).locator('.oxd-table-cell');
    await expect(cells.nth(2)).toHaveText(firstAndMiddle);
    await expect(cells.nth(3)).toHaveText(lastName);
  }

  async expectNoRecords(): Promise<void> {
    await expect(this.rows).toHaveCount(0);
    await expect(this.page.getByText(Message.NO_RECORDS).first()).toBeVisible();
  }

  async deleteEmployee(employeeId: string): Promise<void> {
    await this.row(employeeId).locator('button:has(i.bi-trash)').click();
    await this.page.getByRole('button', { name: 'Yes, Delete' }).click();
    await this.expectToast(Message.DELETED);
  }
}
