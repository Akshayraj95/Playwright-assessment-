import { expect, Locator, Page } from '@playwright/test';
import { Message, Route } from '@data/constants';
import { EmployeeData } from '@utils/dataFactory';
import { BasePage } from '../BasePage';

export class AddEmployeePage extends BasePage {
  protected readonly path = Route.ADD_EMPLOYEE;

  readonly firstName: Locator;
  readonly middleName: Locator;
  readonly lastName: Locator;
  readonly createLoginToggle: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.locator('input[name="firstName"]');
    this.middleName = page.locator('input[name="middleName"]');
    this.lastName = page.locator('input[name="lastName"]');
    this.createLoginToggle = page.locator('.oxd-switch-input');
    this.saveButton = page.locator('button[type="submit"]');
  }

  get employeeIdInput(): Locator {
    return this.inputByLabel('Employee Id');
  }

  /**
   * Fills the Add Employee form. With `withLogin` it also creates the
   * employee's system user, which OrangeHRM gives the ESS role.
   * Returns the new employee's internal number (empNumber) from the URL.
   */
  async createEmployee(employee: EmployeeData, { withLogin = true } = {}): Promise<string> {
    await this.firstName.fill(employee.firstName);
    await this.middleName.fill(employee.middleName);
    await this.lastName.fill(employee.lastName);
    await this.employeeIdInput.fill(employee.employeeId);

    if (withLogin) {
      await this.createLoginToggle.click();
      await this.inputByLabel('Username').fill(employee.username);
      await this.group('Status').getByText('Enabled', { exact: true }).click();
      await this.inputByLabel('Password').fill(employee.password);
      await this.inputByLabel('Confirm Password').fill(employee.password);
    }

    await this.saveButton.click();
    await this.expectToast(Message.SAVED);
    await expect(this.page).toHaveURL(/pim\/viewPersonalDetails\/empNumber\/\d+/);
    return this.page.url().match(/empNumber\/(\d+)/)![1];
  }
}
