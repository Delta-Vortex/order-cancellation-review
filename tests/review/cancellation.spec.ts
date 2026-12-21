import { expect, test } from '@playwright/test';
import { createTestOrder, STOCK_BEFORE_CANCELLATION as STOCK } from '../../harness/create-test-order';
import { harness } from '../../harness/repositories';
import { cancelOrder } from '../../harness/subject';

// PO-1 to PO-4 are the four product requirements, in the order the product owner gave them.

test.beforeEach(() => harness.reset());

for (const status of ['pending', 'paid', 'packed'] as const) {
  test(`TC-01 PO-1 PO-2 a ${status} order is cancelled and its stock restored`, async () => {
    const order = await createTestOrder({ status, quantity: 4 });

    const result = await cancelOrder(order.id, order.customerId);

    expect(result.status).toBe(200);
    expect(harness.order(order.id)).toEqual({ ...order, status: 'cancelled' });
    expect(harness.stock(order.productId)).toBe(STOCK + 4);
  });
}

test('TC-02 PO-1 a shipped order is refused and nothing changes', async () => {
  const order = await createTestOrder({ status: 'shipped' });

  const result = await cancelOrder(order.id, order.customerId);

  expect(result.status).toBe(400);
  expect(harness.order(order.id)).toEqual(order);
  expect(harness.stock(order.productId)).toBe(STOCK);
});

test('TC-03 PO-2 other orders and products are not affected', async () => {
  const order = await createTestOrder();
  const sameCustomer = await createTestOrder({ customerId: order.customerId });

  await cancelOrder(order.id, order.customerId);

  expect(harness.order(order.id).status).toBe('cancelled');
  expect(harness.order(sameCustomer.id)).toEqual(sameCustomer);
  expect(harness.stock(sameCustomer.productId)).toBe(STOCK);
});

test('TC-04 an unknown order is answered with 404 and nothing changes', async () => {
  const order = await createTestOrder();

  const result = await cancelOrder('order-that-does-not-exist', order.customerId);

  expect(result.status).toBe(404);
  expect(harness.order(order.id)).toEqual(order);
  expect(harness.stock(order.productId)).toBe(STOCK);
});

test('TC-05 PO-3 requests repeated one after the other restore the stock once', async () => {
  const order = await createTestOrder();

  for (let attempt = 1; attempt <= 3; attempt++) {
    const result = await cancelOrder(order.id, order.customerId);
    expect(result.status, `status of request ${attempt}`).toBe(200);
  }

  expect(harness.order(order.id).status).toBe('cancelled');
  expect(harness.stock(order.productId)).toBe(STOCK + order.quantity);
});

test('TC-06 PO-4 a successful cancellation returns a confirmation message', async () => {
  const order = await createTestOrder();

  const result = await cancelOrder(order.id, order.customerId);

  expect(result).toEqual({ status: 200, message: 'Order cancelled' });
});

test('TC-07 PO-3 a retry after a failed stock update restores the stock once', async () => {
  const order = await createTestOrder();
  harness.failNextStockIncrease();

  await cancelOrder(order.id, order.customerId).catch(() => undefined);
  await cancelOrder(order.id, order.customerId);

  expect(harness.order(order.id).status).toBe('cancelled');
  expect(harness.stock(order.productId)).toBe(STOCK + order.quantity);
});
