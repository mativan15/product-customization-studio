/**
 * Requirements 22–43, 25–27, 28, 29–32, 34–42, 43
 */
import { render, screen, waitFor, renderHook, act } from '@testing-library/react';
import React, { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  buildOrderPayload,
  ConfiguratorProvider,
  useConfigurator,
} from '@impl/context/ConfiguratorContext';

function HookWrapper({ children }: { children: React.ReactNode }) {
  return <ConfiguratorProvider>{children}</ConfiguratorProvider>;
}

describe('ConfiguratorProvider / useConfigurator', () => {
  it('req-22: initial layers array is empty', () => {
    function Read() {
      const { layers } = useConfigurator();
      return <div data-testid="n">{layers.length}</div>;
    }
    render(
      <ConfiguratorProvider>
        <Read />
      </ConfiguratorProvider>,
    );
    expect(screen.getByTestId('n').textContent).toBe('0');
  });

  it('req-23: useConfigurator throws outside provider', () => {
    function Bad() {
      useConfigurator();
      return null;
    }
    expect(() => render(<Bad />)).toThrow();
  });

  it('req-24: hook exposes required API surface', () => {
    const keys: string[] = [];
    function Probe() {
      const api = useConfigurator();
      keys.push(...Object.keys(api).sort());
      return null;
    }
    render(
      <ConfiguratorProvider>
        <Probe />
      </ConfiguratorProvider>,
    );
    expect(keys).toEqual(
      [
        'addColorLayer',
        'addImageLayerFromFile',
        'addPatternLayer',
        'addTextLayer',
        'layers',
        'removeLayer',
        'reorderLayers',
        'setLayerField',
        'toggleLayerVisible',
        'totalUsd',
      ].sort(),
    );
  });

  it('req-28: new layers use crypto.randomUUID for id', async () => {
    const spy = vi.spyOn(crypto, 'randomUUID').mockReturnValue('uuid-test-1');
    function Add() {
      const { addColorLayer, layers } = useConfigurator();
      useEffect(() => {
        addColorLayer();
      }, [addColorLayer]);
      return <span data-testid="id">{layers[0]?.id ?? ''}</span>;
    }
    render(
      <ConfiguratorProvider>
        <Add />
      </ConfiguratorProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('id').textContent).toBe('uuid-test-1'));
    spy.mockRestore();
  });

  it('req-29: addColorLayer default sole #ff0000', async () => {
    let layers: unknown[] = [];
    function Add() {
      const h = useConfigurator();
      useEffect(() => {
        h.addColorLayer();
        layers = h.layers;
      }, []);
      return null;
    }
    render(
      <ConfiguratorProvider>
        <Add />
      </ConfiguratorProvider>,
    );
    await waitFor(() => expect(layers.length).toBe(1));
    const l = layers[0] as { kind: string; regionId: string; hex: string; visible: boolean };
    expect(l.kind).toBe('color');
    expect(l.regionId).toBe('sole');
    expect(l.hex.toLowerCase()).toBe('#ff0000');
    expect(l.visible).toBe(true);
  });

  it('req-30: addPatternLayer default sole p1', async () => {
    let layers: unknown[] = [];
    function Add() {
      const h = useConfigurator();
      useEffect(() => {
        h.addPatternLayer();
        layers = h.layers;
      }, []);
      return null;
    }
    render(
      <ConfiguratorProvider>
        <Add />
      </ConfiguratorProvider>,
    );
    await waitFor(() => expect(layers.length).toBe(1));
    const l = layers[0] as { kind: string; patternId: string; regionId: string };
    expect(l.kind).toBe('pattern');
    expect(l.patternId).toBe('p1');
    expect(l.regionId).toBe('sole');
  });

  it('req-31: addTextLayer default HELLO / 24 / center / 0 rotation', async () => {
    let layers: unknown[] = [];
    function Add() {
      const h = useConfigurator();
      useEffect(() => {
        h.addTextLayer();
        layers = h.layers;
      }, []);
      return null;
    }
    render(
      <ConfiguratorProvider>
        <Add />
      </ConfiguratorProvider>,
    );
    await waitFor(() => expect(layers.length).toBe(1));
    const l = layers[0] as {
      kind: string;
      content: string;
      fontSizePx: number;
      position: { u: number; v: number };
      rotationDeg: number;
      regionId: string;
    };
    expect(l.kind).toBe('text');
    expect(l.content).toBe('HELLO');
    expect(l.fontSizePx).toBe(24);
    expect(l.position).toEqual({ u: 0.5, v: 0.5 });
    expect(l.rotationDeg).toBe(0);
    expect(l.regionId).toBe('sole');
  });

  it('req-34 req-35 req-36: addImageLayerFromFile sets label, sourceFileName, dataUrl prefixes', async () => {
    const file = new File([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])], 'shot.png', {
      type: 'image/png',
    });
    const { result } = renderHook(() => useConfigurator(), { wrapper: HookWrapper });
    await act(async () => {
      result.current.addImageLayerFromFile(file);
    });
    await waitFor(() => expect(result.current.layers.length).toBe(1));
    const l = result.current.layers[0] as {
      kind: string;
      label: string;
      sourceFileName: string;
      dataUrl: string;
    };
    expect(l.kind).toBe('image');
    expect(l.label).toBe('shot.png');
    expect(l.sourceFileName).toBe('shot.png');
    expect(l.dataUrl.startsWith('data:image/png;base64,')).toBe(true);

    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    const jf = new File([jpegBytes], 'a.jpg', { type: 'image/jpeg' });
    await act(async () => {
      result.current.addImageLayerFromFile(jf);
    });
    await waitFor(() => expect(result.current.layers.length).toBe(2));
    const l2 = result.current.layers[1] as { dataUrl: string };
    expect(l2.dataUrl.startsWith('data:image/jpeg;base64,')).toBe(true);
  });
});

describe('buildOrderPayload', () => {
  it('req-25 req-26 req-27: visible only, totalUsd from full list, USD, image keeps sourceFileName', async () => {
    const { calculateTotalUsd } = await import('@impl/config/pricing');
    const layers = [
      {
        id: 'a',
        kind: 'pattern' as const,
        regionId: 'sole' as const,
        visible: true,
        label: 'p',
        patternId: 'p1' as const,
      },
      {
        id: 'b',
        kind: 'image' as const,
        regionId: 'upper' as const,
        visible: false,
        label: 'hidden',
        sourceFileName: 'x.png',
        dataUrl: 'data:image/png;base64,',
      },
      {
        id: 'c',
        kind: 'image' as const,
        regionId: 'accent' as const,
        visible: true,
        label: 'shown',
        sourceFileName: 'y.png',
        dataUrl: 'data:image/png;base64,xx',
      },
    ];
    const payload = buildOrderPayload(layers as never);
    expect(payload.currency).toBe('USD');
    expect(payload.layers.length).toBe(2);
    expect(payload.totalUsd).toBe(calculateTotalUsd(layers));
    const img = payload.layers.find((x: { kind: string }) => x.kind === 'image') as {
      sourceFileName: string;
    };
    expect(img.sourceFileName).toBe('y.png');
  });
});

describe('setLayerField / removeLayer / reorder / toggle / totalUsd', () => {
  it('req-37 req-38 req-39: patch applies; sourceFileName stripped; label changes on image', async () => {
    const file = new File([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])], 'orig.png', {
      type: 'image/png',
    });
    const { result } = renderHook(() => useConfigurator(), { wrapper: HookWrapper });
    await act(async () => {
      result.current.addImageLayerFromFile(file);
    });
    await waitFor(() => expect(result.current.layers.length).toBe(1));
    const id = (result.current.layers[0] as { id: string }).id;
    await act(async () => {
      result.current.setLayerField(id, {
        label: 'new-label',
        sourceFileName: 'hijack.png',
      } as never);
    });
    const layer = result.current.layers[0] as {
      label: string;
      sourceFileName: string;
    };
    expect(layer.label).toBe('new-label');
    expect(layer.sourceFileName).toBe('orig.png');
  });

  it('req-40: removeLayer drops layer', async () => {
    const { result } = renderHook(() => useConfigurator(), { wrapper: HookWrapper });
    await act(async () => {
      result.current.addColorLayer();
    });
    const id = (result.current.layers[0] as { id: string }).id;
    await act(async () => {
      result.current.removeLayer(id);
    });
    expect(result.current.layers.length).toBe(0);
  });

  it('req-41: reorderLayers changes order only', async () => {
    const { result } = renderHook(() => useConfigurator(), { wrapper: HookWrapper });
    await act(async () => {
      result.current.addColorLayer();
      result.current.addPatternLayer();
    });
    const [a, b] = result.current.layers as { id: string }[];
    await act(async () => {
      result.current.reorderLayers(b.id, a.id);
    });
    expect((result.current.layers as { id: string }[]).map((x) => x.id)).toEqual([b.id, a.id]);
  });

  it('req-42: toggleLayerVisible flips flag', async () => {
    const { result } = renderHook(() => useConfigurator(), { wrapper: HookWrapper });
    await act(async () => {
      result.current.addColorLayer();
    });
    const id = (result.current.layers[0] as { id: string }).id;
    expect((result.current.layers[0] as { visible: boolean }).visible).toBe(true);
    await act(async () => {
      result.current.toggleLayerVisible(id);
    });
    expect((result.current.layers[0] as { visible: boolean }).visible).toBe(false);
  });

  it('req-43: totalUsd tracks calculateTotalUsd', async () => {
    const { calculateTotalUsd } = await import('@impl/config/pricing');
    const { result } = renderHook(() => useConfigurator(), { wrapper: HookWrapper });
    await act(async () => {
      result.current.addPatternLayer();
    });
    expect(result.current.totalUsd).toBe(calculateTotalUsd(result.current.layers as never));
  });
});

describe('text layer constraints (req-32 req-33)', () => {
  it('req-32: trimmed-empty text content is not accepted on existing text layer', async () => {
    const { result } = renderHook(() => useConfigurator(), { wrapper: HookWrapper });
    await act(async () => {
      result.current.addTextLayer();
    });
    const id = (result.current.layers[0] as { id: string }).id;
    await act(async () => {
      result.current.setLayerField(id, { content: '   ' } as never);
    });
    const content = (result.current.layers[0] as { content: string }).content;
    expect(content.trim().length).toBeGreaterThan(0);
  });

  it('req-33: fontSizePx stays within 12–96 after extreme setLayerField', async () => {
    const { result } = renderHook(() => useConfigurator(), { wrapper: HookWrapper });
    await act(async () => {
      result.current.addTextLayer();
    });
    const id = (result.current.layers[0] as { id: string }).id;
    await act(async () => {
      result.current.setLayerField(id, { fontSizePx: 500 } as never);
    });
    const fs = (result.current.layers[0] as { fontSizePx: number }).fontSizePx;
    expect(fs).toBeGreaterThanOrEqual(12);
    expect(fs).toBeLessThanOrEqual(96);
  });
});
