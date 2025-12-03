import { useMemo } from 'react';
import { useConfigurator } from '../context/ConfiguratorContext';
import '../styles/studio.css';
import { ConfiguratorCanvas } from './ConfiguratorCanvas';
import { ConfiguratorCanvasOverlay } from './ConfiguratorCanvasOverlay';
import { LayerPanel } from './LayerPanel';
import { OrderSummaryPanel } from './OrderSummaryPanel';
import { ShareButton } from './ShareButton';

export function StudioLayout(): JSX.Element {
  const { layers } = useConfigurator();
  const insideCanvas = useMemo(() => <ConfiguratorCanvasOverlay />, []);
  return (
    <div className="studio-root">
      <LayerPanel />
      <div className="col-canvas">
        <div className="canvas-share-slot">
          <ShareButton />
        </div>
        <ConfiguratorCanvas layers={layers} insideCanvas={insideCanvas} />
      </div>
      <OrderSummaryPanel />
    </div>
  );
}
