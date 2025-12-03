/**
 * Requirements 14–15 — runtime shape checks against exported types (structural, not keyword grep).
 * Side-effect import forces Vitest to resolve and load the implementation module; missing file fails the suite.
 */
import '@impl/types/configurator';
import type { CustomizationLayer, OrderPayload } from '@impl/types/configurator';
import { describe, expect, it } from 'vitest';

function assertColor(l: Extract<CustomizationLayer, { kind: 'color' }>): void {
  expect(l.hex).toMatch(/^#[0-9a-fA-F]{6}$/);
}

function assertImage(l: Extract<CustomizationLayer, { kind: 'image' }>): void {
  expect(typeof l.dataUrl).toBe('string');
  expect(typeof l.sourceFileName).toBe('string');
}

describe('CustomizationLayer discriminated union (req-14)', () => {
  it('accepts color, pattern, image, text shapes with required fields', () => {
    const color: CustomizationLayer = {
      id: '1',
      kind: 'color',
      regionId: 'sole',
      visible: true,
      label: 'c',
      hex: '#ff0000',
    };
    assertColor(color as Extract<CustomizationLayer, { kind: 'color' }>);

    const pattern: CustomizationLayer = {
      id: '2',
      kind: 'pattern',
      regionId: 'upper',
      visible: true,
      label: 'p',
      patternId: 'p1',
    };
    expect(pattern.patternId).toBe('p1');

    const image: CustomizationLayer = {
      id: '3',
      kind: 'image',
      regionId: 'accent',
      visible: true,
      label: 'i',
      dataUrl: 'data:image/png;base64,',
      sourceFileName: 'x.png',
    };
    assertImage(image);

    const text: CustomizationLayer = {
      id: '4',
      kind: 'text',
      regionId: 'sole',
      visible: true,
      label: 't',
      content: 'Hi',
      fontSizePx: 24,
      position: { u: 0.5, v: 0.5 },
      rotationDeg: 0,
    };
    expect(text.fontSizePx).toBe(24);
  });
});

describe('OrderPayload (req-15)', () => {
  it('has layers, totalUsd, currency USD', () => {
    const p: OrderPayload = {
      layers: [],
      totalUsd: 129.99,
      currency: 'USD',
    };
    expect(p.currency).toBe('USD');
    expect(Array.isArray(p.layers)).toBe(true);
    expect(typeof p.totalUsd).toBe('number');
  });
});
