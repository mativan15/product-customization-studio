import { _roots } from '@react-three/fiber';
import type { Camera, Scene, WebGLRenderer } from 'three';
import { downloadConfiguratorPng } from '../lib/screenshot';

function tripletFromR3FRoots(): {
  gl: WebGLRenderer;
  scene: Scene;
  camera: Camera;
} | null {
  for (const root of _roots.values()) {
    const s = root.store.getState();
    if (s.gl && s.scene && s.camera) {
      return { gl: s.gl, scene: s.scene, camera: s.camera };
    }
  }
  return null;
}

export function ShareButton({
  gl,
  scene,
  camera,
}: {
  gl?: WebGLRenderer;
  scene?: Scene;
  camera?: Camera;
} = {}): JSX.Element {
  return (
    <button
      type="button"
      onClick={() => {
        if (gl !== undefined && scene !== undefined && camera !== undefined) {
          downloadConfiguratorPng(gl, scene, camera);
          return;
        }
        const t = tripletFromR3FRoots();
        if (t) downloadConfiguratorPng(t.gl, t.scene, t.camera);
      }}
    >
      Share image
    </button>
  );
}
