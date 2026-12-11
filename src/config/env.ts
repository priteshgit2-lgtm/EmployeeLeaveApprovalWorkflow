import dotenv from 'dotenv';

dotenv.config();

const optional = (key: string, fallback = ''): string => process.env[key] ?? fallback;

export const env = {
  baseUrl: optional('BASE_URL', 'https://opensource-demo.orangehrmlive.com'),
  admin: {
    username: optional('ADMIN_USERNAME', 'Admin'),
    password: optional('ADMIN_PASSWORD', 'admin123'),
  },
  employee: {
    username: optional('EMPLOYEE_USERNAME'),
    password: optional('EMPLOYEE_PASSWORD'),
    fullName: optional('EMPLOYEE_FULL_NAME'),
  },
  leaveType: optional('LEAVE_TYPE'),
};

/** Fails fast with a clear message when pre-configured employee data is missing. */
export function requireEmployeeConfig(): void {
  const missing = Object.entries({
    EMPLOYEE_USERNAME: env.employee.username,
    EMPLOYEE_PASSWORD: env.employee.password,
    EMPLOYEE_FULL_NAME: env.employee.fullName,
    LEAVE_TYPE: env.leaveType,
  })
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}. See .env.example.`);
  }
}
