import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/** Landing page after login. */
export class DashboardPage extends BasePage {
  private readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }
}
