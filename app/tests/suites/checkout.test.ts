/**
 * Requirements 16–17
 */
import { describe, expect, it, vi } from 'vitest';

describe('submitOrder', () => {
  it('req-16: resolves after ~250ms with fixed orderId and payload totalUsd', async () => {
    const { submitOrder } = await import('@impl/lib/checkout');
    const { buildOrderPayload } = await import('@impl/context/ConfiguratorContext');
    const payload = buildOrderPayload([]);
    const t0 = performance.now();
    const out = await submitOrder(payload);
    const dt = performance.now() - t0;
    expect(out.orderId).toBe('ORD-DEMO-001');
    expect(out.totalUsd).toBe(payload.totalUsd);
    expect(dt).toBeGreaterThanOrEqual(240);
    expect(dt).toBeLessThan(4000);
  });

  it('req-17: does not call fetch while resolving', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.reject(new Error('fetch should not run')),
    );
    const { submitOrder } = await import('@impl/lib/checkout');
    const { buildOrderPayload } = await import('@impl/context/ConfiguratorContext');
    await submitOrder(buildOrderPayload([]));
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
