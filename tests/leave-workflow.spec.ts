import { expect, test } from '@playwright/test';
import { EmployeeProvisioner } from '../src/api/EmployeeProvisioner';
import { env } from '../src/config/env';
import { LeaveRequest } from '../src/models/LeaveRequest';
import { ApplyLeavePage } from '../src/pages/ApplyLeavePage';
import { DashboardPage } from '../src/pages/DashboardPage';
import { LeaveListPage } from '../src/pages/LeaveListPage';
import { LoginPage } from '../src/pages/LoginPage';
import { MyLeavePage } from '../src/pages/MyLeavePage';
import { TopBar } from '../src/pages/components/TopBar';
import { formatForOrangeHrm, pickFutureWorkingDay } from '../src/utils/workCalendar';

// OrangeHRM shows an approved leave that is still in the future as "Scheduled".
const APPROVED_FUTURE_LEAVE_STATUS = 'Scheduled';

test.describe('Leave approval workflow', () => {
  test('employee applies for leave and manager approves it', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const topBar = new TopBar(page);
    const applyLeavePage = new ApplyLeavePage(page);
    const leaveListPage = new LeaveListPage(page);
    const myLeavePage = new MyLeavePage(page);

    let requestUnderTest: LeaveRequest;

    // Precondition: an isolated employee with a leave entitlement, created by the admin
    await loginPage.open();
    await loginPage.login(env.admin.username, env.admin.password);
    await dashboardPage.expectLoaded();
    const employee = await new EmployeeProvisioner(page.request).createEmployee(env.leaveType);
    await topBar.logout();
    await loginPage.expectLoaded();

    await test.step('Employee applies for leave on a future date', async () => {
      await loginPage.login(employee.username, employee.password);
      await dashboardPage.expectLoaded();

      const leaveDate = formatForOrangeHrm(await pickFutureWorkingDay(page.request, 1));
      await applyLeavePage.open();
      const leaveRequest = await applyLeavePage.applyForLeave(env.leaveType, leaveDate, leaveDate);

      // Validation 1: the leave request is created with a valid ID
      expect(Number.isInteger(leaveRequest.id) && leaveRequest.id > 0, 'Leave request ID must be a positive integer').toBe(true);
      requestUnderTest = leaveRequest;
    });

    await topBar.logout();
    await loginPage.expectLoaded();

    await test.step('Manager approves the leave request', async () => {
      await loginPage.login(env.admin.username, env.admin.password);
      await dashboardPage.expectLoaded();

      await leaveListPage.open();
      await leaveListPage.searchByEmployee(employee.displayName);
      await leaveListPage.expectStatus(requestUnderTest, employee.displayName, 'Pending Approval');
      await leaveListPage.approve(requestUnderTest, employee.displayName);

      // Validation 2: the status is updated after approval
      await leaveListPage.includeStatus(APPROVED_FUTURE_LEAVE_STATUS);
      await leaveListPage.expectStatus(requestUnderTest, employee.displayName, APPROVED_FUTURE_LEAVE_STATUS);
    });

          await topBar.logout();
          await loginPage.expectLoaded();

          await test.step('Employee sees the same approved status after re-login', async () => {
            await loginPage.login(employee.username, employee.password);
            await dashboardPage.expectLoaded();

            await myLeavePage.open();
            await myLeavePage.includeStatus(APPROVED_FUTURE_LEAVE_STATUS);

            // Validation 3: the employee sees the same status the manager set
            await myLeavePage.expectStatus(requestUnderTest, APPROVED_FUTURE_LEAVE_STATUS);
          });
  });
});
