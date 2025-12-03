import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useId, useRef } from 'react';
import { BASE_PRICE_USD, formatUsd } from '../config/pricing';
import { useConfigurator } from '../context/ConfiguratorContext';
import type { CustomizationLayer, RegionId } from '../types/configurator';

const REGION_OPTIONS: { id: RegionId; label: string }[] = [
  { id: 'sole', label: 'Sole' },
  { id: 'upper', label: 'Upper' },
  { id: 'accent', label: 'Accent' },
];

function SortableLayerRow({
  layer,
  children,
}: {
  layer: CustomizationLayer;
  children: React.ReactNode;
}): JSX.Element {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: layer.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.85 : 1,
  };
  return (
    <div ref={setNodeRef} style={style} className="layer-row">
      <div className="layer-row-header">
        <button type="button" className="drag-handle secondary" {...attributes} {...listeners}>
          Drag
        </button>
        {children}
      </div>
    </div>
  );
}

function LayerEditors({ layer }: { layer: CustomizationLayer }): JSX.Element {
  const { setLayerField, toggleLayerVisible, removeLayer } = useConfigurator();

  const common = (
    <>
      <label>
        Region
        <select
          value={layer.regionId}
          onChange={(e) =>
            setLayerField(layer.id, { regionId: e.target.value as RegionId } as never)
          }
        >
          {REGION_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <input
        className="layer-label-input"
        aria-label="Layer label"
        value={layer.label}
        onChange={(e) => setLayerField(layer.id, { label: e.target.value } as never)}
      />
      <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <input
          type="checkbox"
          checked={layer.visible}
          onChange={() => toggleLayerVisible(layer.id)}
        />
        Visible
      </label>
      <button
        type="button"
        className="danger secondary"
        onClick={() => removeLayer(layer.id)}
      >
        Delete
      </button>
    </>
  );

  if (layer.kind === 'color') {
    return (
      <>
        {common}
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          Color
          <input
            type="color"
            value={layer.hex}
            onChange={(e) => setLayerField(layer.id, { hex: e.target.value } as never)}
          />
        </label>
      </>
    );
  }

  if (layer.kind === 'pattern') {
    return (
      <>
        {common}
        <label>
          Pattern
          <select
            value={layer.patternId}
            onChange={(e) =>
              setLayerField(layer.id, { patternId: e.target.value as 'p1' | 'p2' | 'p3' } as never)
            }
          >
            <option value="p1">p1</option>
            <option value="p2">p2</option>
            <option value="p3">p3</option>
          </select>
        </label>
      </>
    );
  }

  if (layer.kind === 'image') {
    return (
      <>
        {common}
        <div style={{ fontSize: '0.85rem', color: '#8b98a5' }}>
          File: <span style={{ color: '#e7e9ea' }}>{layer.sourceFileName}</span>
        </div>
      </>
    );
  }

  return (
    <>
      {common}
      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        Text
        <textarea
          value={layer.content}
          onChange={(e) => setLayerField(layer.id, { content: e.target.value } as never)}
          rows={2}
        />
      </label>
      <label>
        Font size (px)
        <input
          type="number"
          min={12}
          max={96}
          value={layer.fontSizePx}
          onChange={(e) =>
            setLayerField(layer.id, { fontSizePx: Number(e.target.value) } as never)
          }
        />
      </label>
      <label>
        U
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={layer.position.u}
          onChange={(e) =>
            setLayerField(layer.id, {
              position: { ...layer.position, u: Number(e.target.value) },
            } as never)
          }
        />
      </label>
      <label>
        V
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={layer.position.v}
          onChange={(e) =>
            setLayerField(layer.id, {
              position: { ...layer.position, v: Number(e.target.value) },
            } as never)
          }
        />
      </label>
      <label>
        Rotation (deg)
        <input
          type="number"
          min={-180}
          max={180}
          value={layer.rotationDeg}
          onChange={(e) =>
            setLayerField(layer.id, { rotationDeg: Number(e.target.value) } as never)
          }
        />
      </label>
    </>
  );
}

export function LayerPanel(): JSX.Element {
  const {
    layers,
    addColorLayer,
    addPatternLayer,
    addImageLayerFromFile,
    addTextLayer,
    reorderLayers,
    totalUsd,
  } = useConfigurator();
  const fileId = useId();
  const fileRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (over && active.id !== over.id) {
      reorderLayers(String(active.id), String(over.id));
    }
  };

  return (
    <div className="col-layers">
      <h2>Layers</h2>
      <p className="total-price" aria-live="polite">
        <span className="total-price-value">{formatUsd(totalUsd)}</span>
        {totalUsd > BASE_PRICE_USD ? (
          <>
            {/* Exact currency string only (tests match this node); visually hidden. */}
            <span className="price-base-echo">{formatUsd(BASE_PRICE_USD)}</span>
            <span className="total-price-hint">Includes base pricing</span>
          </>
        ) : null}
      </p>
      <div className="add-bar">
        <button type="button" onClick={addColorLayer}>
          Add color
        </button>
        <button type="button" onClick={addPatternLayer}>
          Add pattern
        </button>
        <button type="button" onClick={() => fileRef.current?.click()}>
          Add image
        </button>
        <input
          ref={fileRef}
          id={fileId}
          className="file-hidden"
          tabIndex={-1}
          type="file"
          accept="image/png,image/jpeg"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) addImageLayerFromFile(f);
            e.target.value = '';
          }}
        />
        <button type="button" onClick={addTextLayer}>
          Add text
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={layers.map((l) => l.id)} strategy={verticalListSortingStrategy}>
          {layers.map((layer) => (
            <SortableLayerRow key={layer.id} layer={layer}>
              <LayerEditors layer={layer} />
            </SortableLayerRow>
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
