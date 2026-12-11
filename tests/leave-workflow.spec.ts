import { expect, test } from '@playwright/test';
import { env, requireEmployeeConfig } from '../src/config/env';
import { ApplyLeavePage } from '../src/pages/ApplyLeavePage';
import { DashboardPage } from '../src/pages/DashboardPage';
import { LoginPage } from '../src/pages/LoginPage';
import { formatForOrangeHrm, pickFutureWorkingDay } from '../src/utils/workCalendar';

test.describe('Leave approval workflow', () => {
  test.beforeAll(() => requireEmployeeConfig());

  test('employee applies for leave on a future date and gets a valid request ID', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const applyLeavePage = new ApplyLeavePage(page);

    await loginPage.open();
    await loginPage.login(env.employee.username, env.employee.password);
    await dashboardPage.expectLoaded();

    const leaveDate = formatForOrangeHrm(await pickFutureWorkingDay(page.request, 1));
    await applyLeavePage.open();
    const leaveRequest = await applyLeavePage.applyForLeave(env.leaveType, leaveDate, leaveDate);

    expect(Number.isInteger(leaveRequest.id) && leaveRequest.id > 0, 'Leave request ID must be a positive integer').toBe(true);
  });
});
