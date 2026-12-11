import { Page } from '@playwright/test';
import { createLogger } from '../utils/logger';

export abstract class BasePage {
  protected readonly log;

  constructor(protected readonly page: Page) {
    this.log = createLogger(this.constructor.name);
  }

  async navigateTo(path: string): Promise<void> {
    this.log.info(`Navigating to ${path}`);
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }
}
