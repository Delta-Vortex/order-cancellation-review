// DELIBERATELY BROKEN copy of the submitted code: the stock is never restored.
import { orders } from '../repositories';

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

  await orders.update(order.id, {
    status: 'cancelled'
  });

  return {
    status: 200,
    message: 'Order cancelled'
  };
}
