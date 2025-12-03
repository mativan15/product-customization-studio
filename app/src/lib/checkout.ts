import type { OrderPayload } from '../types/configurator';

export function submitOrder(
  payload: OrderPayload,
): Promise<{ orderId: string; totalUsd: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ orderId: 'ORD-DEMO-001', totalUsd: payload.totalUsd });
    }, 250);
  });
}
