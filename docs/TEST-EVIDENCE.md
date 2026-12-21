# Test Evidence - Order Cancellation

## Results

| Suite | Command | Tests | Passed | Failed |
|---|---|---|---|---|
| Developer's tests | `npm run test:developer` | 3 | 3 | 0 |
| Review tests, no defect found | `npm run test:regression` | 12 | 12 | 0 |
| Review tests, defects | `npm run test:defects` | 4 | 0 | 4 |
| **Total** | `npm test` | **19** | **15** | **4** |
| Developer's tests against broken versions | `npm run test:developer-strength` | 9 | 9 | 0 |

Run on 2026-12-21 with Node.js 22 and Playwright 1.66.1 on Linux, no retries. The last suite should have failed: a pass means that the tests did not notice the broken feature.

All tests of `npm test` were also run 50 times each. The same four failed every time and the other 15 always passed.

| Test | Checks | Expected | Actual | Result |
|---|---|---|---|---|
| TC-00 | Supplied code is unchanged (3 files) | Identical | Identical | Passed |
| TC-01 | Cancel a `pending`, `paid`, `packed` order | Cancelled, stock 10 → 14 | As expected | Passed |
| TC-02 | Cancel a `shipped` order | Refused, nothing changes | As expected | Passed |
| TC-03 | Other orders and products | Unchanged | As expected | Passed |
| TC-04 | Unknown order | 404, nothing changes | As expected | Passed |
| TC-05 | Three requests, one after the other | Stock 10 → 13 | As expected | Passed |
| TC-06 | Confirmation message | `Order cancelled` | As expected | Passed |
| TC-07 | Retry after a failed stock update | Stock 10 → 13 | As expected | Passed |
| TC-08 | Another customer's order | Refused, `paid`, stock 10 | 200, `cancelled`, stock 13 | **Failed**, DEF-001 |
| TC-09 | Two simultaneous requests | Stock 13 | Stock 16 | **Failed**, DEF-002 |
| TC-10 | Retry after a failed order update | Stock 13 | Stock 16 | **Failed**, DEF-003 |
| TC-11 | Dispatched during the cancellation | Refused, `shipped`, stock 10 | 200, `cancelled`, stock 13 | **Failed**, DEF-004 |

The four failures are defects in the feature, not in the tests or the environment. The tests are not marked as expected failures, so `npm test` stays red until the defects are fixed.

## Assumptions of the harness

The order repository, the inventory service and `createTestOrder` were not supplied. `harness/` replaces them.

| ID | Assumption | If it is wrong |
|---|---|---|
| A-01 | `findById` returns a copy of the stored order, or nothing | The results of DEF-002 and DEF-004 may change |
| A-02 | `update` changes only the given fields and does not check the previous status | DEF-002 and DEF-004 may be prevented |
| A-03 | `increase` adds the quantity to the available stock, on every call | DEF-002 and DEF-003 may be prevented |
| A-04 | No transaction or lock surrounds `cancelOrder` | DEF-002, DEF-003 and DEF-004 may be prevented |
| A-05 | A failed call throws an error and changes nothing | DEF-003 must be tested again. See also R-05 |
| A-06 | `createTestOrder()` creates a cancellable order (`paid`, 3 items) and accepts other values | The developer's tests may behave differently |
| A-07 | `shipped` means dispatched. `pending`, `paid` and `packed` do not (Q1) | TC-01 and TC-02 must be changed |

DEF-001 depends on none of these, because the function never uses the customer ID.

## Checks of the review tests

| Check | Result |
|---|---|
| Review tests against a temporary corrected copy of the feature | All 16 passed, so the four failures are caused by the defects |
| Review tests against "stock never restored" | 9 of 16 failed |
| Review tests against "order never marked as cancelled" | 10 of 16 failed |
| Review tests against "repeat restores the stock" | 5 of 16 failed, including TC-05, which passes with the submitted code |

The corrected copy is not part of this repository, because the fix is the developer's task.

## Limitations

- The tests cover the function, not an API, a database or a user interface.
- The harness shows that overlapping requests can go wrong, not how often this happens in production.
- A fix may use new repository methods. The harness must then be extended to match them.
- Refunds, emails and login were not tested, because no code or requirement was supplied.
