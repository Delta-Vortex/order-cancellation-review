# Order Cancellation Review

Review of a submitted order cancellation feature, with an executable test harness built with [Playwright Test](https://playwright.dev/docs/intro) and TypeScript. No browser is used or needed.

**Result: do not release.** See the [review report](docs/REVIEW-REPORT.md).

- [Review report](docs/REVIEW-REPORT.md): recommendation, findings, test gaps, time spent
- [Defect reports](docs/DEFECT-REPORTS.md)
- [Test evidence](docs/TEST-EVIDENCE.md): results and assumptions
- [Open questions](docs/PRODUCT-QUESTIONS.md)

## Setup

Requires [Node.js](https://nodejs.org/) 22 or newer.

```bash
git clone https://github.com/Delta-Vortex/order-cancellation-review.git
cd order-cancellation-review
npm ci
```

## Running the tests

| Command | What it does | Expected now |
|---|---|---|
| `npm test` | Developer's tests and review tests | 15 passed, 4 failed |
| `npm run test:developer` | Only the developer's tests | 3 passed |
| `npm run test:regression` | Review tests without the defects | 12 passed |
| `npm run test:defects` | Only the tests that show a defect | 4 failed |
| `npm run test:developer-strength` | Developer's tests against broken versions | 9 passed, which shows that they miss the errors |
| `npm run report` | Open the HTML report of the last run | |
| `npm run typecheck` | Check the TypeScript code | No errors |

On Windows, use `npm.cmd` and `npx.cmd` if PowerShell blocks scripts.

## Project structure

```
handover/         Code exactly as supplied, for comparison
src/              Supplied code, with only the missing import added
harness/          Replacements for the missing repository, inventory and test helper
harness/faulty/   Deliberately broken versions, only used to measure the developer's tests
tests/developer/  Developer's tests, with only the missing imports added
tests/review/     Review tests
docs/             Reports
```
