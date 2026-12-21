import { expect, test } from '@playwright/test';
import { createTestOrder, STOCK_BEFORE_CANCELLATION as STOCK } from '../../harness/create-test-order';
import { harness } from '../../harness/repositories';
import { cancelOrder } from '../../harness/subject';

// These tests assert the required behaviour and FAIL while the defects in docs/DEFECT-REPORTS.md are
// open. Soft assertions are used so that a report shows every wrong value, not only the first.

const defect = (id: string) => ({
  tag: '@defect',
  annotation: { type: 'defect', description: `${id}, see docs/DEFECT-REPORTS.md` },
});

test.beforeEach(() => harness.reset());

test('TC-08 PO-1 DEF-001 a customer cannot cancel the order of another customer', defect('DEF-001'), async () => {
  const order = await createTestOrder({ customerId: 'customer-A' });

  const result = await cancelOrder(order.id, 'customer-B');

  // The required status code is not specified, so any refusal is accepted.
  expect.soft(result.status, 'status for customer B').toBeGreaterThanOrEqual(400);
  expect.soft(harness.order(order.id).status, 'order of customer A').toBe('paid');
  expect.soft(harness.stock(order.productId), 'stock').toBe(STOCK);
});

test('TC-09 PO-3 DEF-002 two simultaneous requests restore the stock once', defect('DEF-002'), async () => {
  const order = await createTestOrder();

  await Promise.allSettled([
    cancelOrder(order.id, order.customerId),
    cancelOrder(order.id, order.customerId),
  ]);

  expect.soft(harness.order(order.id).status, 'order').toBe('cancelled');
  expect.soft(harness.stock(order.productId), 'stock').toBe(STOCK + order.quantity);
});

test('TC-10 PO-3 DEF-003 a retry after a failed order update restores the stock once', defect('DEF-003'), async () => {
  const order = await createTestOrder();
  harness.failNextOrderUpdate();

  await cancelOrder(order.id, order.customerId).catch(() => undefined);
  await cancelOrder(order.id, order.customerId);

  expect.soft(harness.order(order.id).status, 'order').toBe('cancelled');
  expect.soft(harness.stock(order.productId), 'stock').toBe(STOCK + order.quantity);
});

test('TC-11 PO-1 DEF-004 an order dispatched during the cancellation stays shipped', defect('DEF-004'), async () => {
  const order = await createTestOrder({ status: 'packed' });
  harness.afterNextOrderRead(() => harness.saveOrder({ ...order, status: 'shipped' }));

  const result = await cancelOrder(order.id, order.customerId);

  expect.soft(result.status, 'status').toBeGreaterThanOrEqual(400);
  expect.soft(harness.order(order.id).status, 'order').toBe('shipped');
  expect.soft(harness.stock(order.productId), 'stock').toBe(STOCK);
});
