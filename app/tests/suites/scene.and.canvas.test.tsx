/**
 * Requirements 48–52, 56–57, 58–66, 73–76 (scene graph via react-test-renderer where possible),
 * 66 context menu on canvas.
 */
import { Canvas } from '@react-three/fiber';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { describe, expect, it, vi } from 'vitest';
import { ConfiguratorCanvas } from '@impl/components/ConfiguratorCanvas';
import { ProductScene } from '@impl/components/ProductScene';
import { ShareButton } from '@impl/components/ShareButton';
import * as THREE from 'three';

function collectInstances(
  node: TestRenderer.ReactTestInstance,
  out: TestRenderer.ReactTestInstance[],
): void {
  out.push(node);
  for (const ch of node.children) {
    if (typeof ch === 'object' && ch !== null) {
      collectInstances(ch as TestRenderer.ReactTestInstance, out);
    }
  }
}

function meshDescendants(mesh: TestRenderer.ReactTestInstance): TestRenderer.ReactTestInstance[] {
  const acc: TestRenderer.ReactTestInstance[] = [];
  collectInstances(mesh, acc);
  return acc;
}

describe('ConfiguratorCanvas', () => {
  const slot = (
    <group name="inside-marker">
      <ambientLight intensity={0} />
    </group>
  );

  it('req-52: wrapper exposes Product 3D view aria-label', () => {
    render(<ConfiguratorCanvas layers={[]} insideCanvas={slot} />);
    const el = document.querySelector('[aria-label="Product 3D view"]');
    expect(el).toBeTruthy();
  });

  it('req-49: Canvas receives gl with preserveDrawingBuffer true', async () => {
    let tree!: TestRenderer.ReactTestRenderer;
    await act(() => {
      tree = TestRenderer.create(<ConfiguratorCanvas layers={[]} insideCanvas={slot} />);
    });
    const flat: TestRenderer.ReactTestInstance[] = [];
    collectInstances(tree.root, flat);
    const canvasInst = flat.find(
      (n) =>
        (n.props as { gl?: { preserveDrawingBuffer?: boolean } })?.gl?.preserveDrawingBuffer === true,
    );
    expect(canvasInst).toBeTruthy();
    const gl = (canvasInst!.props as { gl?: { preserveDrawingBuffer?: boolean } }).gl;
    expect(gl?.preserveDrawingBuffer).toBe(true);
    tree.unmount();
  });

  it('req-50 req-51: first Canvas child is ProductScene; second is insideCanvas slot', async () => {
    const marker = (
      <group name="inside-marker">
        <ambientLight intensity={0} />
      </group>
    );
    let tree!: TestRenderer.ReactTestRenderer;
    await act(() => {
      tree = TestRenderer.create(<ConfiguratorCanvas layers={[]} insideCanvas={marker} />);
    });
    const flat: TestRenderer.ReactTestInstance[] = [];
    collectInstances(tree.root, flat);
    const canvasInst = flat.find(
      (n) =>
        (n.props as { gl?: { preserveDrawingBuffer?: boolean } })?.gl?.preserveDrawingBuffer === true,
    );
    expect(canvasInst).toBeTruthy();
    const ch = canvasInst!.children as TestRenderer.ReactTestInstance[];
    expect(ch.length).toBeGreaterThanOrEqual(2);
    const first = ch[0];
    const second = ch[1];
    expect(first.type === ProductScene).toBe(true);
    expect((second.props as { name?: string }).name).toBe('inside-marker');
    tree.unmount();
  });
});

describe('ProductScene structure', () => {
  it('req-58 req-59 req-60 req-61 req-62 req-63 req-64 req-65: Bounds, three named meshes, box 1x1x1, materials, lights, OrbitControls', async () => {
    let tree!: TestRenderer.ReactTestRenderer;
    await act(() => {
      tree = TestRenderer.create(
        <Canvas>
          <ProductScene layers={[]} />
        </Canvas>,
      );
    });
    const flat: TestRenderer.ReactTestInstance[] = [];
    collectInstances(tree.root, flat);
    const boundsLike = flat.some(
      (n) =>
        (n.props as { margin?: number; fit?: boolean; clip?: boolean })?.margin === 1.2 &&
        (n.props as { fit?: boolean }).fit === true,
    );
    expect(boundsLike).toBe(true);

    const meshes = flat.filter((n) => n.type === 'mesh');
    expect(meshes).toHaveLength(3);
    const meshNames = meshes.map((m) => (m.props as { name?: string }).name).sort();
    expect(meshNames).toEqual(['accent', 'sole', 'upper']);

    for (const m of meshes) {
      expect((m.props as { userData?: { regionId?: string } }).userData?.regionId).toBe(
        (m.props as { name?: string }).name,
      );
      const desc = meshDescendants(m);
      const box = desc.find((n) => n.type === 'boxGeometry') as TestRenderer.ReactTestInstance;
      expect(box).toBeTruthy();
      expect((box.props as { args?: number[] }).args).toEqual([1, 1, 1]);
      const mat = desc.find((n) => n.type === 'meshStandardMaterial') as TestRenderer.ReactTestInstance;
      expect((mat.props as { metalness?: number }).metalness).toBe(0);
      expect((mat.props as { roughness?: number }).roughness).toBe(0.8);
      const col = (mat.props as { color?: string | number }).color as string | number | undefined;
      const hex =
        typeof col === 'number'
          ? `#${col.toString(16).padStart(6, '0')}`
          : String(col ?? '').toLowerCase();
      expect(hex.includes('cccccc') || col === 0xcccccc || col === 13421772).toBe(true);
    }

    const dir = flat.find((n) => n.type === 'directionalLight');
    expect(dir).toBeTruthy();
    expect((dir!.props as { position?: number[] }).position).toEqual([5, 10, 7.5]);
    expect((dir!.props as { intensity?: number }).intensity).toBe(1.1);
    expect((dir!.props as { castShadow?: boolean }).castShadow).toBe(true);

    const amb = flat.find((n) => n.type === 'ambientLight');
    expect((amb!.props as { intensity?: number }).intensity).toBe(0.35);

    const oc = flat.find(
      (n) =>
        (n.type as { name?: string })?.name === 'OrbitControls' ||
        String((n.type as { displayName?: string })?.displayName).includes('OrbitControls'),
    );
    expect(oc).toBeTruthy();
    const op = oc!.props as Record<string, unknown>;
    expect(op.enableDamping).toBe(true);
    expect(op.dampingFactor).toBe(0.08);
    expect(op.minDistance).toBe(2);
    expect(op.maxDistance).toBe(12);
    expect(op.maxPolarAngle).toBe(Math.PI * 0.95);
    expect(op.target).toEqual([0, 0.4, 0]);

    tree.unmount();
  });

  it('req-73 req-74 req-75 req-76: text layer produces Decal child with placement props', async () => {
    const textLayer = {
      id: 't1',
      kind: 'text' as const,
      regionId: 'sole' as const,
      visible: true,
      label: 'x',
      content: 'Hi',
      fontSizePx: 24,
      position: { u: 0.25, v: 0.75 },
      rotationDeg: 45,
    };
    let tree!: TestRenderer.ReactTestRenderer;
    await act(() => {
      tree = TestRenderer.create(
        <Canvas>
          <ProductScene layers={[textLayer] as never} />
        </Canvas>,
      );
    });
    const flat: TestRenderer.ReactTestInstance[] = [];
    collectInstances(tree.root, flat);
    const soleMesh = flat.find((m) => m.type === 'mesh' && (m.props as { name?: string }).name === 'sole');
    expect(soleMesh).toBeTruthy();
    const soleFlat = meshDescendants(soleMesh!);
    const decalInst = soleFlat.find(
      (n) =>
        (n.type as { name?: string })?.name === 'Decal' ||
        String((n.type as { displayName?: string })?.displayName).includes('Decal'),
    );
    expect(decalInst).toBeTruthy();
    const dp = decalInst!.props as {
      position?: number[];
      scale?: number | number[] | THREE.Vector3;
    };
    expect(dp.position).toEqual([0.25 - 0.5, 0.75 - 0.5, 0.501]);
    const sc = (24 / 24) * 0.35;
    const s = dp.scale;
    if (Array.isArray(s)) {
      expect(s[0]).toBeCloseTo(sc);
      expect(s[1]).toBeCloseTo(sc);
      expect(s[2]).toBeCloseTo(sc);
    } else if (s && typeof s === 'object' && 'x' in s) {
      expect((s as THREE.Vector3).x).toBeCloseTo(sc);
      expect((s as THREE.Vector3).y).toBeCloseTo(sc);
      expect((s as THREE.Vector3).z).toBeCloseTo(sc);
    } else if (typeof s === 'number') {
      expect(s).toBeCloseTo(sc);
    }
    tree.unmount();
  });
});

describe('ShareButton', () => {
  it('req-56 req-57: button Share image triggers downloadConfiguratorPng', async () => {
    const shot = await import('@impl/lib/screenshot');
    const spy = vi.spyOn(shot, 'downloadConfiguratorPng').mockImplementation(() => {});
    const gl = new THREE.WebGLRenderer();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera();
    render(<ShareButton gl={gl} scene={scene} camera={camera} />);
    await userEvent.click(screen.getByRole('button', { name: 'Share image' }));
    expect(spy).toHaveBeenCalledWith(gl, scene, camera);
    spy.mockRestore();
    gl.dispose();
  });
});

describe('App canvas context menu (req-66)', () => {
  it('suppresses context menu on WebGL canvas for orbit', async () => {
    const { default: App } = await import('@impl/App');
    render(<App />);
    const canvas = document.querySelector('canvas');
    expect(canvas).toBeTruthy();
    const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    const allowed = canvas!.dispatchEvent(ev);
    expect(allowed).toBe(false);
  });
});
