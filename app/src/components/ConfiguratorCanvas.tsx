import { Canvas } from '@react-three/fiber';
import type { ReactNode } from 'react';
import type { CustomizationLayer } from '../types/configurator';
import { ProductScene } from './ProductScene';

export function ConfiguratorCanvas({
  layers,
  insideCanvas,
}: {
  layers: CustomizationLayer[];
  insideCanvas?: ReactNode;
}): JSX.Element {
  return (
    <div
      aria-label="Product 3D view"
      onContextMenu={(e) => e.preventDefault()}
      style={{
        width: '100%',
        flex: 1,
        minHeight: 520,
        /* Definite height so R3F useMeasure > 0; height:100% on Canvas would collapse with parent height:auto */
        height: 'clamp(520px, 55vh, 900px)',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
      }}
    >
      <Canvas
        shadows
        camera={{ fov: 45, position: [3.2, 2.2, 4.5], near: 0.1, far: 200 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        style={{ width: '100%', height: '100%', flex: 1, minHeight: 0, display: 'block' }}
      >
        <ProductScene layers={layers} />
        {insideCanvas}
      </Canvas>
    </div>
  );
}
