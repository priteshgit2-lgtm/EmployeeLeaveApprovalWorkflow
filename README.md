# OrangeHRM Leave Approval – Playwright + TypeScript

Automates Scenario 7 (Employee Leave Approval with Role-Based Validation) against
https://opensource-demo.orangehrmlive.com/ using the Page Object Model.

> Work in progress – built incrementally. See commit history.

## Prerequisites
- Node.js 18+
- npm

## Setup
```bash
npm install
npx playwright install chromium
copy .env.example .env   # then fill in the employee details
```

## Planned structure
```
src/config     environment configuration
src/utils      logger and shared helpers
src/pages      page objects
src/fixtures   custom Playwright fixtures
tests          test specs
```
