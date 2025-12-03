/**
 * Requirement 99 — every Expected Interface module path resolves at runtime (absolute dynamic import).
 */
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { implPath } from '../helpers/implRoot';

/** Paths under IMPLEMENTATION_ROOT matching the prompt Expected Interface. */
const interfaceModulePaths = [
  'src/config/pricing.ts',
  'src/types/configurator.ts',
  'src/lib/checkout.ts',
  'src/lib/screenshot.ts',
  'src/context/ConfiguratorContext.tsx',
  'src/components/ProductScene.tsx',
  'src/components/ConfiguratorCanvas.tsx',
  'src/components/LayerPanel.tsx',
  'src/components/OrderSummaryPanel.tsx',
  'src/components/ShareButton.tsx',
  'src/components/ConfiguratorCanvasOverlay.tsx',
  'src/components/StudioLayout.tsx',
  'src/App.tsx',
] as const;

describe('exports: expected interface modules resolve', () => {
  for (const rel of interfaceModulePaths) {
    it(`req-99: import ${rel}`, async () => {
      const url = pathToFileURL(implPath(rel)).href;
      const mod = await import(url);
      expect(mod).toBeTruthy();
    });
  }
});
