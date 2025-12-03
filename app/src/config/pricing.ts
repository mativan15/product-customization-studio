export const BASE_PRICE_USD = 129.99;

export const SURCHARGE_USD = {
  pattern: 4.5,
  image: 9,
  text: 6,
} as const;

export function calculateTotalUsd(
  layers: ReadonlyArray<{ kind: 'color' | 'pattern' | 'image' | 'text'; visible: boolean }>,
): number {
  let total = BASE_PRICE_USD;
  for (const layer of layers) {
    if (!layer.visible) continue;
    if (layer.kind === 'color') continue;
    total += SURCHARGE_USD[layer.kind];
  }
  return total;
}

export function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
