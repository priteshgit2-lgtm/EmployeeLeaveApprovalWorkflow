import { APIRequestContext } from '@playwright/test';
import { createLogger } from '../utils/logger';

export interface TestEmployee {
  username: string;
  password: string;
  displayName: string;
}

const API = '/web/index.php/api/v2';
const ESS_ROLE_ID = 2;
const ENTITLEMENT_DAYS = 10;

/**
 * Creates a fresh ESS employee (employee + login + leave entitlement) through the admin API.
 * Gives every run isolated data, so a shared demo site cannot cause overlapping leave or missing entitlement.
 * The request context must already be authenticated as admin.
 */
export class EmployeeProvisioner {
  private readonly log = createLogger('EmployeeProvisioner');

  constructor(private readonly request: APIRequestContext) {}

  async createEmployee(leaveTypeName: string): Promise<TestEmployee> {
    const suffix = Date.now().toString().slice(-6);
    const firstName = 'Ess';
    const lastName = `Tester${suffix}`;
    const username = `ess.${suffix}`;
    const password = `Ess@${suffix}x`;

    const employee = await this.post('/pim/employees', { firstName, middleName: '', lastName, employeeId: suffix });
    await this.post('/admin/users', {
      username,
      password,
      status: true,
      userRoleId: ESS_ROLE_ID,
      empNumber: employee.empNumber,
    });

    const leaveTypeId = await this.findLeaveTypeId(leaveTypeName);
    const year = new Date().getFullYear();
    await this.post('/leave/leave-entitlements', {
      empNumber: employee.empNumber,
      leaveTypeId,
      fromDate: `${year}-01-01`,
      toDate: `${year}-12-31`,
      entitlement: ENTITLEMENT_DAYS,
    });

    this.log.info(`Created employee "${firstName} ${lastName}" with login ${username}`);
    return { username, password, displayName: `${firstName} ${lastName}` };
  }

  private async findLeaveTypeId(name: string): Promise<number> {
    const response = await this.request.get(`${API}/leave/leave-types`);
    const body = (await response.json()) as { data: { id: number; name: string }[] };
    const leaveType = body.data.find((type) => type.name === name);
    if (!leaveType) {
      throw new Error(`Leave type "${name}" not found`);
    }
    return leaveType.id;
  }

  private async post(path: string, data: unknown): Promise<{ empNumber: number }> {
    const response = await this.request.post(`${API}${path}`, { data });
    if (!response.ok()) {
      throw new Error(`POST ${path} failed with ${response.status()}: ${await response.text()}`);
    }
    return (await response.json()).data;
  }
}
