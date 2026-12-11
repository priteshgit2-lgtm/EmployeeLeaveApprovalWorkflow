import { Locator, Page, expect } from '@playwright/test';
import { LeaveRequest } from '../models/LeaveRequest';
import { BasePage } from './BasePage';

export class MyLeavePage extends BasePage {
  private readonly heading: Locator;
  private readonly statusDropdown: Locator;
  private readonly searchButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'My Leave List' });
    this.statusDropdown = page.locator('.oxd-input-group').filter({ hasText: 'Show Leave with Status' }).locator('.oxd-select-text');
    this.searchButton = page.getByRole('button', { name: 'Search' });
  }

  async open(): Promise<void> {
    await this.navigateTo('/web/index.php/leave/viewMyLeaveList');
    await expect(this.heading).toBeVisible();
  }

  /** Adds a status to the "Show Leave with Status" filter and re-runs the search. */
  async includeStatus(status: string): Promise<void> {
    await this.statusDropdown.click();
    await this.page.getByRole('option', { name: status, exact: true }).click();
    await this.heading.click();
    await this.searchButton.click();
  }

  /** The list does not show request IDs, so a request is identified by type and date. */
  async expectStatus(request: LeaveRequest, status: string): Promise<void> {
    const row = this.page
      .locator('.oxd-table-card')
      .filter({ hasText: request.leaveType })
      .filter({ hasText: request.fromDate });
    await expect(row).toContainText(status);
  }
}
