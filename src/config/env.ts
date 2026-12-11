import dotenv from 'dotenv';

dotenv.config();

const optional = (key: string, fallback = ''): string => process.env[key] ?? fallback;

export const env = {
  baseUrl: optional('BASE_URL', 'https://opensource-demo.orangehrmlive.com'),
  admin: {
    username: optional('ADMIN_USERNAME', 'Admin'),
    password: optional('ADMIN_PASSWORD', 'admin123'),
  },
  leaveType: optional('LEAVE_TYPE', 'CAN - Vacation'),
  // Set to "chrome" to use the installed Google Chrome instead of bundled Chromium
  browserChannel: optional('BROWSER_CHANNEL'),
};
