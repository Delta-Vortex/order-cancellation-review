# Open Questions - Order Cancellation

## For the product owner

| ID | Question | Why it matters | Current behaviour | Needed before release |
|---|---|---|---|---|
| Q1 | When exactly is an order dispatched? Can a `packed` order still be cancelled? | Decides which orders can be cancelled | Everything except `shipped` can be cancelled | Yes |
| Q2 | What should a customer see who cancels an already cancelled order: success, or "already cancelled"? | The requirement covers only the stock | 200 without a message | Yes |
| Q3 | What counts as confirmation: a message on the screen, an email, or both? | Decides whether PO-4 is met | Only a message returned by the function | Yes |
| Q4 | What happens to the payment when a paid order is cancelled? | Customers could lose money | No refund in the supplied code | Yes |
| Q5 | When is stock reserved: when the order is placed, or when it is paid? | Cancelling a `pending` order may add stock that was never taken | Stock is increased for `pending` too | Yes |
| Q6 | If an order is cancelled and dispatched at the same moment, which one wins? | Needed for the fix of DEF-004 | The cancellation wins | Yes |
| Q7 | What should the customer see when a cancellation is refused? Should "not your order" look the same as "order not found"? | A different answer reveals that the order exists | Status code only, no text | No |
| Q8 | May anyone else cancel an order, such as customer service? | An ownership check must allow for it | Anyone can (DEF-001) | No |
| Q9 | Must the time, person and reason of a cancellation be stored? | Support and accounting | Not stored | No |

## For the developer

| ID | Request or question | Relates to |
|---|---|---|
| D1 | Please supply the order repository, the inventory service, `createTestOrder` and the code that calls `cancelOrder` | All |
| D2 | Is the owner of the order checked anywhere else? Does `customerId` come from the login? | DEF-001, R-07 |
| D3 | Does `cancelOrder` run in a transaction, and does it lock the order? | DEF-002, DEF-003, DEF-004 |
| D4 | Does `inventory.increase` release a reservation or raise the stock? Can it recognise a repeated call? | R-04, R-05 |
| D5 | What does the customer get when the repository or the inventory service fails? | R-06 |
| D6 | Where did the passing test run take place, and with a real or a simulated database? | F-01 |
