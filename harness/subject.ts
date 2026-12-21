import { test } from '@playwright/test';
import { cancelOrder as submitted } from '../src/order-service';
import { cancelOrder as repeatRestoresStock } from './faulty/repeat-restores-stock';
import { cancelOrder as statusNeverSaved } from './faulty/status-never-saved';
import { cancelOrder as stockNeverRestored } from './faulty/stock-never-restored';

const implementations = {
  submitted,
  'stock-never-restored': stockNeverRestored,
  'status-never-saved': statusNeverSaved,
  'repeat-restores-stock': repeatRestoresStock,
};

export type Implementation = keyof typeof implementations;

/**
 * Calls the submitted code, or a deliberately broken version if the Playwright project asks for one.
 * The broken versions only measure what the developer's tests can detect.
 */
export const cancelOrder: typeof submitted = (orderId, customerId) => {
  const name = (test.info().project.metadata.implementation ?? 'submitted') as Implementation;
  return implementations[name](orderId, customerId);
};
