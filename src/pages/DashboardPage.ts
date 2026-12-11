import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/** Landing page after login; also owns the top-bar user menu used to log out. */
export class DashboardPage extends BasePage {
  private readonly heading: Locator;
  private readonly userMenu: Locator;
  private readonly logoutMenuItem: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.userMenu = page.locator('.oxd-userdropdown-tab');
    this.logoutMenuItem = page.getByRole('menuitem', { name: 'Logout' });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }

  async logout(): Promise<void> {
    this.log.info('Logging out');
    await this.userMenu.click();
    await this.logoutMenuItem.click();
  }
}
