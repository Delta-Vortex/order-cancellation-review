// DELIBERATELY BROKEN copy of the submitted code: the check for an already cancelled order is missing.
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

  await inventory.increase(
    order.productId,
    order.quantity
  );

  await orders.update(order.id, {
    status: 'cancelled'
  });

  return {
    status: 200,
    message: 'Order cancelled'
  };
}
