import { test } from '@playwright/test';
import { env } from '../src/config/env';
import { DashboardPage } from '../src/pages/DashboardPage';
import { LoginPage } from '../src/pages/LoginPage';
import { TopBar } from '../src/pages/components/TopBar';

test.describe('Authentication', () => {
  test('admin can log in and log out', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const topBar = new TopBar(page);

    await loginPage.open();
    await loginPage.login(env.admin.username, env.admin.password);
    await dashboardPage.expectLoaded();

    await topBar.logout();
    await loginPage.expectLoaded();
  });

  test('invalid credentials show an error message', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(env.admin.username, 'wrong-password');
    await loginPage.expectErrorMessage('Invalid credentials');
  });
});
