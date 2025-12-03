import { buildOrderPayload, useConfigurator } from '../context/ConfiguratorContext';
import { submitOrder } from '../lib/checkout';
import type { CustomizationLayer } from '../types/configurator';

function Thumbnail({ layer }: { layer: CustomizationLayer }): JSX.Element {
  if (layer.kind === 'color') {
    return (
      <div
        style={{
          width: 64,
          height: 64,
          backgroundColor: layer.hex,
          flexShrink: 0,
          borderRadius: 4,
        }}
      />
    );
  }
  if (layer.kind === 'pattern') {
    return (
      <img
        src={`/patterns/${layer.patternId}.png`}
        width={64}
        height={64}
        alt=""
        style={{ flexShrink: 0, borderRadius: 4 }}
      />
    );
  }
  if (layer.kind === 'image') {
    return (
      <img
        src={layer.dataUrl}
        width={64}
        height={64}
        alt=""
        style={{ flexShrink: 0, borderRadius: 4 }}
      />
    );
  }
  const preview = layer.content.slice(0, 8);
  return (
    <div
      style={{
        width: 64,
        height: 64,
        fontSize: 10,
        border: '1px solid #ccc',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        borderRadius: 4,
        overflow: 'hidden',
        textAlign: 'center',
      }}
    >
      {preview}
    </div>
  );
}

export function OrderSummaryPanel(): JSX.Element {
  const { layers } = useConfigurator();
  const visible = layers.filter((l) => l.visible);

  return (
    <div className="col-summary">
      <h2>Order summary</h2>
      {visible.map((layer) => (
        <div key={layer.id} className="summary-row">
          <Thumbnail layer={layer} />
          <div className="summary-meta">
            <div style={{ fontWeight: 600 }}>{layer.label}</div>
            <div style={{ color: '#8b98a5' }}>
              {layer.kind} · {layer.regionId}
            </div>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="place-order"
        onClick={() => void submitOrder(buildOrderPayload(layers))}
      >
        Place order
      </button>
    </div>
  );
}
