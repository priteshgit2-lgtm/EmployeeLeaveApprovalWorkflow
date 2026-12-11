import { Locator, Page } from '@playwright/test';
import { createLogger } from '../../utils/logger';

/** Header shared by every page after login. */
export class TopBar {
  private readonly log = createLogger('TopBar');
  private readonly userMenu: Locator;
  private readonly userName: Locator;
  private readonly logoutMenuItem: Locator;

  constructor(page: Page) {
    this.userMenu = page.locator('.oxd-userdropdown-tab');
    this.userName = page.locator('.oxd-userdropdown-name');
    this.logoutMenuItem = page.getByRole('menuitem', { name: 'Logout' });
  }

  /** Display name of the logged-in user, e.g. "Jane Doe". */
  async getUserName(): Promise<string> {
    return (await this.userName.innerText()).trim();
  }

  async logout(): Promise<void> {
    this.log.info('Logging out');
    await this.userMenu.click();
    await this.logoutMenuItem.click();
  }
}
