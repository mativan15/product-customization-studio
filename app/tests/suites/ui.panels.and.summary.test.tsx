/**
 * Requirements 46–47, 78–95, 87; overlay wiring 53–55 via integration.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfiguratorProvider } from '@impl/context/ConfiguratorContext';
import { StudioLayout } from '@impl/components/StudioLayout';

describe('StudioLayout composition (req-46 req-47)', () => {
  it('renders canvas region, layer controls, and order summary affordances', () => {
    render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    expect(document.querySelector('[aria-label="Product 3D view"]')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add color' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Place order' })).toBeTruthy();
  });
});

describe('LayerPanel (req-78–req-86)', () => {
  it('req-81: exposes add controls with mandated labels', () => {
    render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    expect(screen.getByRole('button', { name: 'Add color' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add pattern' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add image' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add text' })).toBeTruthy();
  });

  it('req-82: Add image uses hidden file input with png and jpeg accept', async () => {
    const { container } = render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    const hidden = container.querySelector('input[type="file"][accept="image/png,image/jpeg"]');
    expect(hidden).toBeTruthy();
    const hi = hidden as HTMLInputElement;
    expect(hi.tabIndex).toBeLessThanOrEqual(0);
  });

  it('req-78 req-79: rows show label, visibility toggle, delete after adding a color layer', async () => {
    const user = userEvent.setup();
    render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Add color' }));
    const colorInputs = document.querySelectorAll('input[type="color"]');
    expect(colorInputs.length).toBeGreaterThan(0);
    const toggles = screen.getAllByRole('checkbox');
    expect(toggles.length).toBeGreaterThan(0);
    const deletes = screen.getAllByRole('button', { name: /delete|remove/i });
    expect(deletes.length).toBeGreaterThan(0);
  });

  it('req-83 req-84: pattern row exposes select with p1–p3', async () => {
    const user = userEvent.setup();
    render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Add pattern' }));
    const sel = document.querySelector('select');
    expect(sel).toBeTruthy();
    const opts = [...(sel as HTMLSelectElement).options].map((o) => o.value);
    expect(opts).toEqual(expect.arrayContaining(['p1', 'p2', 'p3']));
  });

  it('req-85 req-86: image row shows sourceFileName; text row exposes textarea and numeric/range inputs', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    const png = new File([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])], 'upload-name.png', {
      type: 'image/png',
    });
    const input = container.querySelector(
      'input[type="file"][accept="image/png,image/jpeg"]',
    ) as HTMLInputElement;
    expect(input).toBeTruthy();
    await user.upload(input, png);
    expect(await screen.findByText('upload-name.png')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Add text' }));
    expect(document.querySelector('textarea')).toBeTruthy();
    const ranges = document.querySelectorAll('input[type="range"]');
    expect(ranges.length).toBeGreaterThanOrEqual(2);
  });
});

describe('pricing display (req-87)', () => {
  it('shows USD currency with two fraction digits', async () => {
    const user = userEvent.setup();
    render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Add pattern' }));
    const price = await screen.findByText(/\$129\.\d{2}/);
    expect(price.textContent).toMatch(/^\$1[0-9]{2}\.\d{2}$/);
  });
});

describe('OrderSummaryPanel (req-88–req-95)', () => {
  it('req-88: submitOrder payload lists fewer layers after hiding one', async () => {
    const user = userEvent.setup();
    const shot = await import('@impl/lib/checkout');
    const spy = vi.spyOn(shot, 'submitOrder');
    render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Add color' }));
    await user.click(screen.getByRole('button', { name: 'Add pattern' }));
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    await waitFor(() => expect(spy).toHaveBeenCalled());
    const firstCount = (spy.mock.calls[0][0] as { layers: unknown[] }).layers.length;
    spy.mockClear();
    await user.click(screen.getAllByRole('checkbox')[0]);
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    await waitFor(() => expect(spy).toHaveBeenCalled());
    const secondCount = (spy.mock.calls[0][0] as { layers: unknown[] }).layers.length;
    expect(firstCount).toBe(2);
    expect(secondCount).toBe(1);
    spy.mockRestore();
  });

  it('req-88 req-89 req-90–req-93: visible rows, thumbnails, place order', async () => {
    const user = userEvent.setup();
    const shot = await import('@impl/lib/checkout');
    const spy = vi.spyOn(shot, 'submitOrder');
    render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Add color' }));
    await user.click(screen.getByRole('button', { name: 'Add pattern' }));
    await user.click(screen.getByRole('button', { name: 'Add text' }));

    expect(document.querySelector('img[src="/patterns/p1.png"]')).toBeTruthy();
    expect(document.querySelector('div[style*="rgb"]') ?? document.querySelector('[style*="background"]')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(spy).toHaveBeenCalled();
    const arg = spy.mock.calls[0][0] as { totalUsd: number; currency: string };
    expect(arg.currency).toBe('USD');
    const pending = spy.mock.results[0]?.value as Promise<{ orderId: string; totalUsd: number }>;
    const res = await pending;
    expect(res.orderId).toBe('ORD-DEMO-001');
    expect(res.totalUsd).toBe(arg.totalUsd);
    spy.mockRestore();
  });
});

describe('Share integration (req-53–req-55 req-57)', () => {
  it('clicking Share image invokes downloadConfiguratorPng with renderer state', async () => {
    const user = userEvent.setup();
    const dl = await import('@impl/lib/screenshot');
    const spy = vi.spyOn(dl, 'downloadConfiguratorPng').mockImplementation(() => {});
    render(
      <ConfiguratorProvider>
        <StudioLayout />
      </ConfiguratorProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Share image' }));
    expect(spy).toHaveBeenCalled();
    const args = spy.mock.calls[0];
    expect(args[0]).toBeDefined();
    expect(args[1]).toBeDefined();
    expect(args[2]).toBeDefined();
    spy.mockRestore();
  });
});
