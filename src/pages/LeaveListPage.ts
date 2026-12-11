import { Locator, Page, expect } from '@playwright/test';
import { LeaveRequest } from '../models/LeaveRequest';
import { BasePage } from './BasePage';

/** Matches "First Last" against "First Middle Last". */
function nameMatcher(displayName: string): RegExp {
  const parts = displayName.split(' ').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`${parts[0]}.*${parts[parts.length - 1]}`);
}

export class LeaveListPage extends BasePage {
  private readonly heading: Locator;
  private readonly employeeNameInput: Locator;
  private readonly statusDropdown: Locator;
  private readonly searchButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Leave List' });
    this.employeeNameInput = page.getByPlaceholder('Type for hints...');
    this.statusDropdown = this.fieldGroup('Show Leave with Status').locator('.oxd-select-text');
    this.searchButton = page.getByRole('button', { name: 'Search' });
  }

  async open(): Promise<void> {
    await this.navigateTo('/web/index.php/leave/viewLeaveList');
    await expect(this.heading).toBeVisible();
  }

  async searchByEmployee(displayName: string): Promise<void> {
    this.log.info(`Searching leave requests for "${displayName}"`);
    const [firstName] = displayName.split(' ');
    await this.employeeNameInput.pressSequentially(firstName, { delay: 100 });
    await this.page.locator('.oxd-autocomplete-option').filter({ hasText: nameMatcher(displayName) }).first().click();
    await this.searchButton.click();
  }

  /** Adds a status to the "Show Leave with Status" filter and re-runs the search. */
  async includeStatus(status: string): Promise<void> {
    await this.statusDropdown.click();
    await this.page.getByRole('option', { name: status, exact: true }).click();
    await this.heading.click();
    await this.searchButton.click();
  }

  async approve(request: LeaveRequest, employeeName: string): Promise<void> {
    this.log.info(`Approving leave request ${request.id} (${request.fromDate})`);
    await this.requestRow(request, employeeName).getByRole('button', { name: 'Approve' }).click();
  }

  async expectStatus(request: LeaveRequest, employeeName: string, status: string): Promise<void> {
    await expect(this.requestRow(request, employeeName)).toContainText(status);
  }

  /**
   * The list does not show request IDs, so a request is identified by employee, type and date.
   * The header shows "First Last" while the list shows "First Middle Last", hence the name matcher.
   */
  private requestRow(request: LeaveRequest, displayName: string): Locator {
    return this.page
      .locator('.oxd-table-card')
      .filter({ hasText: nameMatcher(displayName) })
      .filter({ hasText: request.leaveType })
      .filter({ hasText: request.fromDate });
  }

  private fieldGroup(label: string): Locator {
    return this.page.locator('.oxd-input-group').filter({ hasText: label });
  }
}
