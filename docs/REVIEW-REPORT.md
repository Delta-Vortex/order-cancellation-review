# Review Report - Order Cancellation

## Release recommendation

**Do not release.** The claim "ready for production" is not justified.

- **Any customer can cancel any order.** `cancelOrder` receives the customer ID but never uses it (DEF-001, Critical). This breaks the first product requirement and is visible in the supplied code itself. It is enough to stop the release.
- **The stock can be restored twice** when two requests overlap (DEF-002) or when a request is repeated after a failure (DEF-003). **A dispatched order can end up as cancelled** (DEF-004). All three are High. The supplied code has no protection against them. The code that was not supplied would have to provide it.
- **The passing tests do not support the claim.** They check only the status code. The same three tests also pass when the stock is never restored.

### The developer's claims

| Claim | Verdict | Evidence |
|---|---|---|
| All automated tests pass | True in the harness, but proves little | 3 of 3 pass. They also pass against three deliberately broken versions (9 of 9) |
| Order cancellation works correctly | **False** | DEF-001. The normal flow works (TC-01, TC-06) |
| Stock is restored | True in the normal flow, not tested by the developer | TC-01, TC-03 |
| Repeated cancellation requests are handled | **Only partly** | One after the other: yes (TC-05). Overlapping or after a failure: no (DEF-002, DEF-003) |
| The change is ready for production | **False** | One Critical and three High defects |

### Conditions for a new review

1. DEF-001 is fixed.
2. DEF-002, DEF-003 and DEF-004 are fixed, or the developer shows the code that prevents them.
3. The order repository, the inventory service and the calling code are supplied.
4. The product owner has answered Q1 to Q6 in [PRODUCT-QUESTIONS.md](PRODUCT-QUESTIONS.md).
5. The developer's tests check the order and the stock, not only the status code.
6. All tests in this repository pass, and the overlap and failure cases are repeated with the real database.

## Requirements

| ID | Product requirement | Result | Tests |
|---|---|---|---|
| PO-1 | Customers can cancel their own orders before dispatch | **Not met** | TC-01, TC-02 passed. TC-08, TC-11 failed |
| PO-2 | Cancelling an order restores its reserved inventory | Met in the harness | TC-01, TC-03 passed |
| PO-3 | Repeated requests must not restore inventory more than once | **Not met** | TC-05, TC-07 passed. TC-09, TC-10 failed |
| PO-4 | Customers receive confirmation of successful cancellation | Unclear | TC-06 passed: the function returns a message. Whether that is enough is open (Q3) |

## Code review findings

Line numbers refer to `src/order-service.ts`.

### Confirmed problems

Visible in the supplied code. They do not depend on the missing files.

| ID | Finding | Lines | Severity |
|---|---|---|---|
| DEF-001 | `customerId` is a parameter but is never read. The function has no ownership check | 7, 9-21 | Critical |
| F-01 | The developer's tests never check the stock or the stored order. See [Developer's tests](#developers-tests) | | High (test gap) |

If the calling code checks the owner, DEF-001 cannot be exploited through that route, but the function is still wrong for every other caller.

### Confirmed weaknesses, effect depends on missing code

The supplied code has no protection, and the harness shows the wrong result. The missing repository or inventory service could still prevent it, for example with a transaction that locks the order. Nothing in the supplied code indicates that.

| ID | Finding | Lines | Severity |
|---|---|---|---|
| DEF-002 | The status is checked first and saved later. Two overlapping requests both pass the check | 9, 19, 23-30 | High |
| DEF-003 | The stock is increased before the order is saved, without a transaction. If saving fails, a retry increases the stock again | 23-30 | High |
| DEF-004 | The update does not check that the order is still undispatched. It overwrites `shipped` | 15, 28-30 | High |

### Risks (assumptions, not confirmed)

| ID | Risk | What would settle it |
|---|---|---|
| R-01 | Paid orders may be cancelled without a refund. The code contains no refund | Q4 |
| R-02 | `packed` orders can be cancelled. The parcel may already be waiting for pickup | Q1 |
| R-03 | If stock is reserved only at payment, cancelling a `pending` order adds stock that was never taken | Q5 |
| R-04 | `inventory.increase` may raise the physical stock instead of releasing a reservation | Inventory code |
| R-05 | If the stock service makes the change but its answer is lost, a retry increases the stock again. No request or order ID is sent that could prevent this | Inventory code |
| R-06 | Errors from the repository or inventory are not handled here. The customer may get an unclear error | Calling code |
| R-07 | If `customerId` comes from the request and not from the login, an ownership check could be bypassed | Calling code |

### Observations (not defects)

- A repeated request returns 200 without a message, a first request returns one (Q2).
- Refusals (400, 404) have no message, so the customer cannot see the reason.
- 409 would describe "already shipped" better than 400. No status codes are specified.
- The time and origin of a cancellation are not recorded.

## Developer's tests

| Test | Checks | Does not check |
|---|---|---|
| customer can cancel an order | Status 200 | Order is cancelled, stock is restored, message is returned |
| shipped order cannot be cancelled | Status 400 | Order and stock are unchanged |
| repeated cancellation succeeds | Status 200 | Stock is restored only once |

**Not tested at all:** another customer's order, unknown order, `pending` and `packed` orders, overlapping requests, failures, dispatch during a cancellation, the confirmation.

To measure this, the unchanged developer tests were run against three broken versions (`npm run test:developer-strength`):

| Broken version | Violates | Developer's tests |
|---|---|---|
| Stock is never restored | PO-2 | 3 of 3 pass |
| Order is never marked as cancelled | PO-1, PO-3 | 3 of 3 pass |
| Every repeated request restores the stock again | PO-3 | 3 of 3 pass |

## Scope

The feature was not changed or fixed. Only the missing import line was added, and TC-00 checks that everything else is identical to the handover. The supplied handover has no imports, so it could not run as delivered.

Details: [DEFECT-REPORTS.md](DEFECT-REPORTS.md), [TEST-EVIDENCE.md](TEST-EVIDENCE.md), [PRODUCT-QUESTIONS.md](PRODUCT-QUESTIONS.md).

## Actual time spent

| Activity | Time |
|---|---|
| Review, harness, tests and reports (2026-12-21, 22:18 to 22:24) | 7 min |
| Local run, own review and submission 
