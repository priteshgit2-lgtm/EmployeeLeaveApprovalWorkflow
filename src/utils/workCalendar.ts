import { APIRequestContext } from '@playwright/test';
import { createLogger } from './logger';

const log = createLogger('WorkCalendar');
const NON_WORKING_DAY = 8;

interface WorkWeekResponse {
  data: Record<string, number>;
}

interface HolidaysResponse {
  data: { date: string }[];
}

interface LeaveRequestsResponse {
  data: { dates: { fromDate: string; toDate: string | null } }[];
}

/** OrangeHRM date used by the API (yyyy-mm-dd). */
function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** OrangeHRM date used by the UI (yyyy-dd-mm). */
export function formatForOrangeHrm(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${day}-${month}`;
}

/**
 * Picks a random future working day using the application's own work-week and holiday
 * configuration, so the chosen date is always accepted by the apply-leave API.
 * Dates the logged-in user already has leave on are skipped to avoid overlapping requests.
 * Candidates stop at the end of the current year, the leave period the employee is entitled for.
 */
export async function pickFutureWorkingDay(request: APIRequestContext, minDaysAhead: number): Promise<Date> {
  const start = new Date();
  start.setDate(start.getDate() + minDaysAhead);
  const end = new Date(start.getFullYear(), 11, 31);

  const workWeek = await getJson<WorkWeekResponse>(request, '/web/index.php/api/v2/leave/workweek?model=indexed');
  const holidays = await getJson<HolidaysResponse>(
    request,
    `/web/index.php/api/v2/leave/holidays?fromDate=${toIsoDate(start)}&toDate=${toIsoDate(end)}`,
  );
  const existingLeave = await getJson<LeaveRequestsResponse>(
    request,
    '/web/index.php/api/v2/leave/leave-requests?limit=50&offset=0&includeEmployees=onlyCurrent',
  );

  const unavailableDates = new Set(holidays.data.map((holiday) => holiday.date));
  existingLeave.data.forEach(({ dates }) => addDateRange(unavailableDates, dates.fromDate, dates.toDate ?? dates.fromDate));

  const candidates: Date[] = [];
  for (const day = new Date(start); day <= end; day.setDate(day.getDate() + 1)) {
    const isWorkingDay = workWeek.data[String(day.getDay())] !== NON_WORKING_DAY;
    if (isWorkingDay && !unavailableDates.has(toIsoDate(day))) {
      candidates.push(new Date(day));
    }
  }

  if (candidates.length === 0) {
    throw new Error(`No working day available between ${toIsoDate(start)} and ${toIsoDate(end)}`);
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  log.info(`Picked leave date ${toIsoDate(chosen)} from ${candidates.length} working days`);
  return chosen;
}

function addDateRange(target: Set<string>, fromIso: string, toIso: string): void {
  const last = new Date(`${toIso}T00:00:00`);
  for (const day = new Date(`${fromIso}T00:00:00`); day <= last; day.setDate(day.getDate() + 1)) {
    target.add(toIsoDate(day));
  }
}

async function getJson<T>(request: APIRequestContext, url: string): Promise<T> {
  const response = await request.get(url);
  if (!response.ok()) {
    throw new Error(`GET ${url} failed with status ${response.status()}`);
  }
  return response.json();
}
