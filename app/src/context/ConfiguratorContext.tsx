import React, { createContext, useContext, useMemo, useReducer, useRef } from 'react';
import { calculateTotalUsd } from '../config/pricing';
import type { CustomizationLayer, OrderPayload } from '../types/configurator';

function stripSourceFileName<T extends object>(patch: T): Omit<T, 'sourceFileName'> {
  const { sourceFileName: _s, ...rest } = patch as T & { sourceFileName?: string };
  return rest;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(file);
  });
}

export function buildOrderPayload(layers: CustomizationLayer[]): OrderPayload {
  const visible = layers.filter((l) => l.visible);
  return {
    layers: visible.map((l) => ({ ...l })),
    totalUsd: calculateTotalUsd(layers),
    currency: 'USD',
  };
}

type ConfiguratorApi = {
  layers: CustomizationLayer[];
  addColorLayer: () => void;
  addPatternLayer: () => void;
  addImageLayerFromFile: (file: File) => void;
  addTextLayer: () => void;
  setLayerField: (id: string, patch: Partial<CustomizationLayer>) => void;
  removeLayer: (id: string) => void;
  reorderLayers: (activeId: string, overId: string) => void;
  toggleLayerVisible: (id: string) => void;
  totalUsd: number;
};

const ConfiguratorContext = createContext<ConfiguratorApi | null>(null);

export function ConfiguratorProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const layersRef = useRef<CustomizationLayer[]>([]);
  const [version, bump] = useReducer((v: number) => v + 1, 0);

  const value = useMemo((): ConfiguratorApi => {
    const snapshot = () => [...layersRef.current];

    return {
      get layers() {
        return snapshot();
      },
      get totalUsd() {
        return calculateTotalUsd(layersRef.current);
      },
      addColorLayer: () => {
        const id = crypto.randomUUID();
        layersRef.current = [
          ...layersRef.current,
          {
            id,
            kind: 'color',
            regionId: 'sole',
            visible: true,
            label: 'Color',
            hex: '#ff0000',
          },
        ];
        bump();
      },
      addPatternLayer: () => {
        const id = crypto.randomUUID();
        layersRef.current = [
          ...layersRef.current,
          {
            id,
            kind: 'pattern',
            regionId: 'sole',
            visible: true,
            label: 'Pattern',
            patternId: 'p1',
          },
        ];
        bump();
      },
      addImageLayerFromFile: (file: File) => {
        void (async () => {
          const dataUrl = await readFileAsDataUrl(file);
          const id = crypto.randomUUID();
          layersRef.current = [
            ...layersRef.current,
            {
              id,
              kind: 'image',
              regionId: 'sole',
              visible: true,
              label: 'Image',
              sourceFileName: file.name,
              dataUrl,
            },
          ];
          bump();
        })();
      },
      addTextLayer: () => {
        const id = crypto.randomUUID();
        layersRef.current = [
          ...layersRef.current,
          {
            id,
            kind: 'text',
            regionId: 'sole',
            visible: true,
            label: 'Text',
            content: 'HELLO',
            fontSizePx: 24,
            position: { u: 0.5, v: 0.5 },
            rotationDeg: 0,
          },
        ];
        bump();
      },
      setLayerField: (id: string, patch: Partial<CustomizationLayer>) => {
        const cleaned = stripSourceFileName(patch) as Partial<CustomizationLayer>;
        layersRef.current = layersRef.current.map((layer) => {
          if (layer.id !== id) return layer;
          if (layer.kind === 'text') {
            if ('content' in cleaned && typeof cleaned.content === 'string') {
              if (cleaned.content.trim().length === 0) return layer;
            }
            const next: CustomizationLayer = { ...layer, ...cleaned } as CustomizationLayer;
            if (next.kind !== 'text') return layer;
            if ('fontSizePx' in cleaned && typeof cleaned.fontSizePx === 'number') {
              next.fontSizePx = Math.round(clamp(cleaned.fontSizePx, 12, 96));
            }
            if (cleaned.position) {
              next.position = {
                u: clamp(cleaned.position.u, 0, 1),
                v: clamp(cleaned.position.v, 0, 1),
              };
            }
            if ('rotationDeg' in cleaned && typeof cleaned.rotationDeg === 'number') {
              next.rotationDeg = clamp(cleaned.rotationDeg, -180, 180);
            }
            return next;
          }
          return { ...layer, ...cleaned } as CustomizationLayer;
        });
        bump();
      },
      removeLayer: (id: string) => {
        layersRef.current = layersRef.current.filter((l) => l.id !== id);
        bump();
      },
      reorderLayers: (activeId: string, overId: string) => {
        const prev = layersRef.current;
        const a = prev.findIndex((l) => l.id === activeId);
        const b = prev.findIndex((l) => l.id === overId);
        if (a < 0 || b < 0) return;
        const next = [...prev];
        const [m] = next.splice(a, 1);
        next.splice(b, 0, m);
        layersRef.current = next;
        bump();
      },
      toggleLayerVisible: (id: string) => {
        layersRef.current = layersRef.current.map((l) =>
          l.id === id ? { ...l, visible: !l.visible } : l,
        );
        bump();
      },
    };
  }, [version]);

  return <ConfiguratorContext.Provider value={value}>{children}</ConfiguratorContext.Provider>;
}

export function useConfigurator(): ConfiguratorApi {
  const ctx = useContext(ConfiguratorContext);
  if (!ctx) {
    throw new Error('useConfigurator must be used within ConfiguratorProvider');
  }
  return ctx;
}
