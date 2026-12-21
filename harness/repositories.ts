/**
 * In-memory replacements for the order repository and the inventory service, which were not
 * supplied. The assumptions are listed in docs/TEST-EVIDENCE.md (A-01 to A-07).
 */
import { setImmediate as nextTick } from 'node:timers/promises';
import type { Order } from '../src/types';

const orderTable = new Map<string, Order>();
const stockTable = new Map<string, number>();

let afterRead: (() => void) | undefined;
let updateFailure: Error | undefined;
let increaseFailure: Error | undefined;

/** The two methods the submitted code calls on the order repository. */
export const orders = {
  async findById(id: string): Promise<Order | undefined> {
    await nextTick();
    const row = orderTable.get(id);
    const copy = row && { ...row }; // like a database: the caller gets a copy, not the stored row
    const hook = afterRead;
    afterRead = undefined;
    hook?.();
    return copy;
  },

  async update(id: string, changes: Partial<Order>): Promise<void> {
    await nextTick();
    const failure = updateFailure;
    updateFailure = undefined;
    if (failure) throw failure;
    const row = orderTable.get(id);
    if (!row) throw new Error(`Harness: order ${id} does not exist`);
    orderTable.set(id, { ...row, ...changes });
  },
};

/** The one method the submitted code calls on the inventory service. */
export const inventory = {
  async increase(productId: string, quantity: number): Promise<void> {
    await nextTick();
    const failure = increaseFailure;
    increaseFailure = undefined;
    if (failure) throw failure;
    stockTable.set(productId, harness.stock(productId) + quantity);
  },
};

/** Test controls. They read and change the stored data directly, not through the code under test. */
export const harness = {
  reset(): void {
    orderTable.clear();
    stockTable.clear();
    afterRead = updateFailure = increaseFailure = undefined;
  },
  saveOrder(order: Order): void {
    orderTable.set(order.id, { ...order });
  },
  order(id: string): Order {
    const row = orderTable.get(id);
    if (!row) throw new Error(`Harness: order ${id} does not exist`);
    return { ...row };
  },
  setStock(productId: string, quantity: number): void {
    stockTable.set(productId, quantity);
  },
  stock(productId: string): number {
    const quantity = stockTable.get(productId);
    if (quantity === undefined) throw new Error(`Harness: product ${productId} has no stock record`);
    return quantity;
  },
  /** Runs once, directly after the next read of an order: another process acting at that moment. */
  afterNextOrderRead(action: () => void): void {
    afterRead = action;
  },
  failNextOrderUpdate(): void {
    updateFailure = new Error('Simulated failure: order update');
  },
  failNextStockIncrease(): void {
    increaseFailure = new Error('Simulated failure: stock increase');
  },
};
