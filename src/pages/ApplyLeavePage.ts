import { Locator, Page, expect } from '@playwright/test';
import { LeaveRequest } from '../models/LeaveRequest';
import { BasePage } from './BasePage';

const LEAVE_REQUESTS_API = /\/api\/v2\/leave\/leave-requests$/;

export class ApplyLeavePage extends BasePage {
  private readonly heading: Locator;
  private readonly leaveTypeDropdown: Locator;
  private readonly fromDateInput: Locator;
  private readonly toDateInput: Locator;
  private readonly applyButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Apply Leave' });
    this.leaveTypeDropdown = this.fieldGroup('Leave Type').locator('.oxd-select-text');
    this.fromDateInput = this.fieldGroup('From Date').getByRole('textbox');
    this.toDateInput = this.fieldGroup('To Date').getByRole('textbox');
    this.applyButton = page.getByRole('button', { name: 'Apply' });
  }

  async open(): Promise<void> {
    await this.navigateTo('/web/index.php/leave/applyLeave');
    await expect(this.heading).toBeVisible();
  }

  /**
   * Applies for leave and returns the request created by the backend.
   * The UI never shows the request ID, so it is read from the API response.
   */
  async applyForLeave(leaveType: string, fromDate: string, toDate: string): Promise<LeaveRequest> {
    this.log.info(`Applying for "${leaveType}" from ${fromDate} to ${toDate}`);

    await this.leaveTypeDropdown.click();
    await this.page.getByRole('option', { name: leaveType, exact: true }).click();
    await this.setDate(this.fromDateInput, fromDate);
    await this.setDate(this.toDateInput, toDate);
    await this.heading.click();

    const responsePromise = this.page.waitForResponse(
      (response) => LEAVE_REQUESTS_API.test(response.url()) && response.request().method() === 'POST',
    );
    await this.applyButton.click();
    const response = await responsePromise;
    expect(response.ok(), `Apply leave API returned ${response.status()}: ${await response.text()}`).toBeTruthy();

    const { data } = await response.json();
    this.log.info(`Leave request created with ID ${data.id}`);
    return { id: data.id, leaveType, fromDate, toDate };
  }

  /** The date widget auto-fills (To Date copies From Date), so clear before typing. */
  private async setDate(input: Locator, value: string): Promise<void> {
    if ((await input.inputValue()) === value) {
      return;
    }
    await input.click();
    await input.press('Control+A');
    await input.press('Backspace');
    await input.fill(value);
    await expect(input).toHaveValue(value);
  }

  private fieldGroup(label: string): Locator {
    return this.page.locator('.oxd-input-group').filter({ hasText: label });
  }
}
