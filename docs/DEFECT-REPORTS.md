# Defect Reports - Order Cancellation

| ID | Title | Severity | Requirement | Certainty |
|---|---|---|---|---|
| DEF-001 | A customer can cancel another customer's order | Critical | PO-1 | Confirmed in the supplied code |
| DEF-002 | Two simultaneous requests restore the stock twice | High | PO-3 | Confirmed in the harness, depends on missing code |
| DEF-003 | A retry after a failed order update restores the stock twice | High | PO-3 | Confirmed in the harness, depends on missing code |
| DEF-004 | An order dispatched during the cancellation is marked as cancelled | High | PO-1 | Confirmed in the harness, depends on missing code |

**Environment:** `cancelOrder` as supplied, in the test harness of this repository (in-memory orders and stock), Node.js 22, Playwright 1.66.1, 2026-12-21

**Status:** all open. **Reproducibility:** always. Run one with `npx playwright test --project=review -g "DEF-001"`.

"Depends on missing code" means that the order repository or inventory service could prevent the problem, for example with a locking transaction. Neither was supplied.

**Starting point for all steps:** an order of 3 items, status `paid`, belonging to customer A. The stock of the product is 10.

## DEF-001 - A customer can cancel another customer's order

**Severity:** Critical | **Requirement:** PO-1 | **Test:** TC-08

**Steps to reproduce**

1. Call `cancelOrder` with the ID of customer A's order and the customer ID of customer B.
2. Read the order and the stock.

**Expected:** The request is refused. The order is still `paid` and the stock is still 10.

**Actual:** Status 200 `Order cancelled`. The order is `cancelled` and the stock is 13.

**Cause:** The parameter `customerId` is never used.

**Impact:** Anyone who knows or guesses an order ID can cancel that order. Customers lose orders, and an attacker could cancel many.

## DEF-002 - Two simultaneous requests restore the stock twice

**Severity:** High | **Requirement:** PO-3 | **Test:** TC-09

**Steps to reproduce**

1. As customer A, call `cancelOrder` twice for the order, without waiting for the first call to finish.
2. Wait for both, then read the stock.

**Expected:** The stock is 13.

**Actual:** The stock is 16.

**Cause:** Both requests read the order before either of them saves `cancelled`, so both pass the check.

**Impact:** The shop offers items it does not have. A double click or an automatic retry by the browser or app is enough.

## DEF-003 - A retry after a failed order update restores the stock twice

**Severity:** High | **Requirement:** PO-3 | **Test:** TC-10

**Steps to reproduce**

1. Make the next `orders.update` fail, as in a short database outage.
2. As customer A, call `cancelOrder`. It fails.
3. Call `cancelOrder` again. It succeeds.
4. Read the stock.

**Expected:** The stock is 13.

**Actual:** The stock is 16. After step 2 it is already 13, although the order is still `paid`.

**Cause:** The stock is increased before the order is saved, and is not taken back when saving fails.

**Impact:** Every failed attempt adds stock that does not exist, and a customer who sees an error will normally try again.

## DEF-004 - An order dispatched during the cancellation is marked as cancelled

**Severity:** High | **Requirement:** PO-1 | **Test:** TC-11

**Steps to reproduce**

1. Use an order with status `packed`.
2. As customer A, call `cancelOrder`.
3. Directly after `cancelOrder` has read the order, set it to `shipped`, as the warehouse would.
4. When the call has finished, read the order and the stock.

**Expected:** The cancellation is refused. The order is `shipped` and the stock is 10.

**Actual:** Status 200 `Order cancelled`. The order is `cancelled` and the stock is 13.

**Cause:** The update overwrites the status without checking that it is unchanged.

**Impact:** The parcel is on its way, but the system shows a cancelled order and items back in stock. The time window is short, so this is rarer than DEF-002.
