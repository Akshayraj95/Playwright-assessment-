import { expect, Locator, Page } from '@playwright/test';
import { Message, Route } from '@data/constants';
import { EmployeeUpdateData } from '@utils/dataFactory';
import { BasePage } from '../BasePage';

/** PIM > Employee > Personal Details (also what an ESS user sees as "My Info"). */
export class PersonalDetailsPage extends BasePage {
  protected path: string = Route.EMPLOYEE_LIST;

  readonly form: Locator;
  readonly firstName: Locator;
  readonly middleName: Locator;
  readonly lastName: Locator;
  readonly saveButton: Locator;
  readonly employeeNameHeading: Locator;

  constructor(page: Page) {
    super(page);
    // The page has two forms (personal details, custom fields); the first is ours.
    this.form = page.locator('.orangehrm-edit-employee-content form').first();
    this.firstName = this.form.locator('input[name="firstName"]');
    this.middleName = this.form.locator('input[name="middleName"]');
    this.lastName = this.form.locator('input[name="lastName"]');
    this.saveButton = this.form.locator('button[type="submit"]');
    this.employeeNameHeading = page.locator('.orangehrm-edit-employee-name h6');
  }

  async openFor(empNumber: string): Promise<void> {
    this.path = Route.PERSONAL_DETAILS(empNumber);
    await this.open();
    await this.waitUntilPopulated();
  }

  /** The form renders empty first and is filled by an API call. */
  async waitUntilPopulated(): Promise<void> {
    await this.waitForLoaders();
    await expect(this.firstName).not.toHaveValue('');
  }

  get employeeId(): Locator {
    return this.inputByLabel('Employee Id', this.form);
  }
  get otherId(): Locator {
    return this.inputByLabel('Other Id', this.form);
  }
  get driversLicense(): Locator {
    return this.inputByLabel("Driver's License Number", this.form);
  }
  get nationality(): Locator {
    return this.selectedValue('Nationality', this.form);
  }
  get maritalStatus(): Locator {
    return this.selectedValue('Marital Status', this.form);
  }

  async updateDetails(update: EmployeeUpdateData): Promise<void> {
    await this.waitUntilPopulated();
    await this.middleName.fill(update.middleName);
    await this.lastName.fill(update.lastName);
    await this.otherId.fill(update.otherId);
    await this.driversLicense.fill(update.driversLicense);
    await this.selectByLabel('Nationality', update.nationality, this.form);
    await this.selectByLabel('Marital Status', update.maritalStatus, this.form);
    await this.saveButton.click();
    await this.expectToast(Message.UPDATED);
  }

  async expectDetails(update: EmployeeUpdateData & { firstName: string; employeeId: string }): Promise<void> {
    await expect(this.firstName).toHaveValue(update.firstName);
    await expect(this.middleName).toHaveValue(update.middleName);
    await expect(this.lastName).toHaveValue(update.lastName);
    await expect(this.employeeId).toHaveValue(update.employeeId);
    await expect(this.otherId).toHaveValue(update.otherId);
    await expect(this.driversLicense).toHaveValue(update.driversLicense);
    await expect(this.nationality).toHaveText(update.nationality);
    await expect(this.maritalStatus).toHaveText(update.maritalStatus);
  }
}
