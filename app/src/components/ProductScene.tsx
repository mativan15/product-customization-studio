import { Bounds, Decal, OrbitControls } from '@react-three/drei';
import { invalidate } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { CustomizationLayer, RegionId } from '../types/configurator';

function makePlaceholderPatternTexture(seed: number): THREE.DataTexture {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const v = (x * 3 + y * 5 + seed * 41) % 255;
      data[i] = v;
      data[i + 1] = (255 - v + seed * 13) % 255;
      data[i + 2] = (seed * 97 + x + y) % 255;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function useImageTexture(dataUrl: string | null): THREE.Texture | null {
  const tex = useMemo(() => {
    if (!dataUrl) return null;
    const loader = new THREE.TextureLoader();
    const t = loader.load(dataUrl);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [dataUrl]);
  useEffect(() => () => tex?.dispose(), [tex]);
  return tex;
}

function resolveRegion(
  layers: CustomizationLayer[],
  regionId: RegionId,
): { color: string; patternId: 'p1' | 'p2' | 'p3' | null; imageDataUrl: string | null } {
  let color = '#cccccc';
  let patternId: 'p1' | 'p2' | 'p3' | null = null;
  let imageDataUrl: string | null = null;
  for (const layer of layers) {
    if (!layer.visible || layer.regionId !== regionId) continue;
    if (layer.kind === 'color') color = layer.hex;
    if (layer.kind === 'pattern') {
      patternId = layer.patternId;
      imageDataUrl = null;
    }
    if (layer.kind === 'image') {
      imageDataUrl = layer.dataUrl;
      patternId = null;
    }
  }
  return { color, patternId, imageDataUrl };
}

function RegionMesh({
  name,
  regionId,
  layers,
  patternTex,
}: {
  name: 'sole' | 'upper' | 'accent';
  regionId: RegionId;
  layers: CustomizationLayer[];
  patternTex: Record<'p1' | 'p2' | 'p3', THREE.Texture>;
}): JSX.Element {
  const { color, patternId, imageDataUrl } = resolveRegion(layers, regionId);
  const imageTex = useImageTexture(imageDataUrl);
  const patternMap = patternId ? patternTex[patternId] : null;
  const map = imageDataUrl ? imageTex : patternMap;

  const textLayers = useMemo(
    () =>
      layers.filter(
        (l): l is Extract<CustomizationLayer, { kind: 'text' }> =>
          l.visible && l.kind === 'text' && l.regionId === regionId,
      ),
    [layers, regionId],
  );

  return (
    <mesh name={name} userData={{ regionId }} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={color}
        map={map}
        metalness={0}
        roughness={0.8}
      />
      {textLayers.map((layer) => (
        <TextDecal key={layer.id} layer={layer} />
      ))}
    </mesh>
  );
}

function TextDecal({ layer }: { layer: Extract<CustomizationLayer, { kind: 'text' }> }): JSX.Element {
  const map = useMemo(() => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2d context');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#111111';
    ctx.font = `${layer.fontSizePx}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(layer.content, size / 2, size / 2);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [layer.content, layer.fontSizePx]);

  useEffect(() => () => map.dispose(), [map]);

  const sc = (layer.fontSizePx / 24) * 0.35;

  return (
    <Decal
      position={[layer.position.u - 0.5, layer.position.v - 0.5, 0.501]}
      scale={sc}
      rotation={THREE.MathUtils.degToRad(layer.rotationDeg)}
      map={map}
    />
  );
}

export function ProductScene({ layers }: { layers: CustomizationLayer[] }): JSX.Element {
  useEffect(() => {
    invalidate();
  }, [layers]);

  const patternTex = useMemo(
    () => ({
      p1: makePlaceholderPatternTexture(1),
      p2: makePlaceholderPatternTexture(2),
      p3: makePlaceholderPatternTexture(3),
    }),
    [],
  );

  useEffect(
    () => () => {
      patternTex.p1.dispose();
      patternTex.p2.dispose();
      patternTex.p3.dispose();
    },
    [patternTex],
  );

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight
        castShadow
        position={[5, 10, 7.5]}
        intensity={1.1}
      />
      <Bounds fit clip observe margin={1.2}>
        <group>
          <RegionMesh name="sole" regionId="sole" layers={layers} patternTex={patternTex} />
          <RegionMesh name="upper" regionId="upper" layers={layers} patternTex={patternTex} />
          <RegionMesh name="accent" regionId="accent" layers={layers} patternTex={patternTex} />
        </group>
      </Bounds>
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={2}
        maxDistance={12}
        maxPolarAngle={Math.PI * 0.95}
        target={[0, 0.4, 0]}
      />
    </>
  );
}
