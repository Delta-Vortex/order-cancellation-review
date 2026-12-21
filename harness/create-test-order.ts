import { randomUUID } from 'node:crypto';
import type { Order } from '../src/types';
import { harness } from './repositories';

/** Stock left after the order reserved its items. */
export const STOCK_BEFORE_CANCELLATION = 10;

/**
 * The developer's tests call createTestOrder(), but it was not supplied. Assumed: it stores a
 * cancellable order of a new product and customer, and accepts overrides.
 */
export async function createTestOrder(overrides: Partial<Order> = {}): Promise<Order> {
  const order: Order = {
    id: `order-${randomUUID()}`,
    customerId: `customer-${randomUUID()}`,
    productId: `product-${randomUUID()}`,
    quantity: 3,
    status: 'paid',
    ...overrides,
  };
  harness.saveOrder(order);
  harness.setStock(order.productId, STOCK_BEFORE_CANCELLATION);
  return order;
}
