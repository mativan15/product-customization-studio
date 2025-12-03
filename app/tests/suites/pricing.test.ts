/**
 * Requirements 10–13, 43 (partial via hook re-export), 87 (formatting observable in UI tests).
 */
import { describe, expect, it } from 'vitest';

describe('pricing exports and calculateTotalUsd', () => {
  it('req-10: BASE_PRICE_USD is 129.99', async () => {
    const { BASE_PRICE_USD } = await import('@impl/config/pricing');
    expect(BASE_PRICE_USD).toBe(129.99);
  });

  it('req-11: SURCHARGE_USD exact map', async () => {
    const { SURCHARGE_USD } = await import('@impl/config/pricing');
    expect(SURCHARGE_USD).toEqual({ pattern: 4.5, image: 9, text: 6 });
  });

  it('req-12: surcharges apply only to visible pattern, image, text; color adds 0', async () => {
    const { calculateTotalUsd, BASE_PRICE_USD, SURCHARGE_USD } = await import('@impl/config/pricing');
    const layers = [
      { kind: 'color' as const, visible: true },
      { kind: 'pattern' as const, visible: true },
      { kind: 'image' as const, visible: true },
      { kind: 'text' as const, visible: true },
      { kind: 'pattern' as const, visible: false },
    ];
    const expected =
      BASE_PRICE_USD +
      SURCHARGE_USD.pattern +
      SURCHARGE_USD.image +
      SURCHARGE_USD.text;
    expect(calculateTotalUsd(layers)).toBeCloseTo(expected, 5);
  });

  it('req-13: only base price when no visible surcharge layers', async () => {
    const { calculateTotalUsd, BASE_PRICE_USD } = await import('@impl/config/pricing');
    expect(
      calculateTotalUsd([
        { kind: 'color', visible: true },
        { kind: 'pattern', visible: false },
      ]),
    ).toBe(BASE_PRICE_USD);
  });
});
