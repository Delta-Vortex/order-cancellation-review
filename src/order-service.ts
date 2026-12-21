// Added by the reviewer: the handover did not include the imports.
import { inventory, orders } from '../harness/repositories';

// ---- Supplied code below this line, unchanged (see handover/) ----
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

  await orders.update(order.id, {
    status: 'cancelled'
  });

  return {
    status: 200,
    message: 'Order cancelled'
  };
}
