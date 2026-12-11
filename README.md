# OrangeHRM Leave Approval – Playwright + TypeScript

Automates Scenario 7 (Employee Leave Approval with Role-Based Validation) against
https://opensource-demo.orangehrmlive.com/ using the Page Object Model.

## Scenario and validations
| # | Validation | Where |
|---|------------|-------|
| 1 | Leave request is created with a valid ID | ID read from the `POST /leave-requests` API response |
| 2 | Manager approval updates the status | Leave List: "Pending Approval" → "Scheduled" |
| 3 | Employee sees the same status after re-login | My Leave List shows "Scheduled" for the same request |

## Prerequisites
- Node.js 18+
- npm

## Setup
```bash
npm install
npx playwright install chromium
copy .env.example .env   # optional: defaults work for the public demo
```

## Run
```bash
npm test             # headless
npm run test:headed  # watch the browser
npm run test:chrome  # run in installed Google Chrome
npm run report       # open the HTML report
npm run typecheck
```
Logs are written to `logs/execution.log`; failures keep a trace, screenshot and video in `test-results/`.

## Structure
```
src/api        EmployeeProvisioner – creates an isolated employee via the admin API
src/config     environment configuration
src/models     LeaveRequest type
src/pages      page objects (Login, Dashboard, ApplyLeave, LeaveList, MyLeave) and components/TopBar
src/utils      logger and work-calendar helper
tests          auth.spec.ts, leave-workflow.spec.ts
```

## Design notes and assumptions
- **Strict POM**: specs contain no selectors; page objects contain no assertions about business outcomes beyond `expect*` helpers.
- **No hardcoded waits**: only Playwright auto-waiting and web-first assertions.
- **Isolated data**: each run creates a new ESS employee with a 10-day entitlement, so the shared demo cannot cause conflicts.
- **Separate roles**: Admin acts as the approving manager; the employee is the provisioned user. A user cannot approve their own leave.
- **Approved status label**: OrangeHRM shows an approved future-dated leave as "Scheduled" (and "Taken" once past).
- **Leave date**: a random future working day, chosen using the work-week, holiday and existing-leave APIs. It is capped at the end of the current leave period, so the run can fail in the last days of December.
- **Date format**: the demo UI uses `yyyy-dd-mm`.

## Known limitations
- The demo site is public, shared and periodically reset; it can be slow, so navigation timeout is 60s.
- Single worker, because tests share one demo backend.
