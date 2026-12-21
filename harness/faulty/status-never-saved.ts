// DELIBERATELY BROKEN copy of the submitted code: the order is never marked as cancelled.
import { inventory, orders } from '../repositories';

export async function cancelOrder(
  orderId: string,
  customerId: string
) {
  const order = await orders.findById(orderId);

  if (!order) {
    return { status: 404 };
  }

  if (order.status === 'shipped') {
    return { status: 400 };
  }

  if (order.status === 'cancelled') {
    return { status: 200 };
  }

  await inventory.increase(
    order.productId,
    order.quantity
  );

  return {
    status: 200,
    message: 'Order cancelled'
  };
}
