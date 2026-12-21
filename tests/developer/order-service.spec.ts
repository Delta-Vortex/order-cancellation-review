// Added by the reviewer: the handover did not include the imports.
import { expect, test } from '@playwright/test';
import { createTestOrder } from '../../harness/create-test-order';
import { cancelOrder } from '../../harness/subject';

// ---- Supplied code below this line, unchanged (see handover/) ----
test('customer can cancel an order', async () => {
  const order = await createTestOrder();

  const result = await cancelOrder(
    order.id,
    order.customerId
  );

  expect(result.status).toBe(200);
});

test('shipped order cannot be cancelled', async () => {
  const order = await createTestOrder({
    status: 'shipped'
  });

  const result = await cancelOrder(
    order.id,
    order.customerId
  );

  expect(result.status).toBe(400);
});

test('repeated cancellation succeeds', async () => {
  const order = await createTestOrder();

  await cancelOrder(order.id, order.customerId);

  const result = await cancelOrder(
    order.id,
    order.customerId
  );

  expect(result.status).toBe(200);
});
