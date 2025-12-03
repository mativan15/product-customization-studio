import type { Camera, Scene, WebGLRenderer } from 'three';

export function downloadConfiguratorPng(
  gl: WebGLRenderer,
  scene: Scene,
  camera: Camera,
): void {
  gl.render(scene, camera);
  const dataUrl = gl.domElement.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = 'configuration.png';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
