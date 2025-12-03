/**
 * Requirements 18–21
 */
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';

describe('downloadConfiguratorPng', () => {
  it('req-18 req-19 req-20 req-21: render, toDataURL png, download filename, preserveDrawingBuffer untouched', async () => {
    const { downloadConfiguratorPng } = await import('@impl/lib/screenshot');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera();
    const gl = new THREE.WebGLRenderer({ preserveDrawingBuffer: true });
    const renderSpy = vi.spyOn(gl, 'render');
    const dataUrl = 'data:image/png;base64,AAA';
    const toDataSpy = vi.spyOn(gl.domElement, 'toDataURL').mockReturnValue(dataUrl);

    const origCreate = document.createElement.bind(document);
    const clickSpy = vi.fn();
    const anchor = origCreate('a') as HTMLAnchorElement;
    anchor.click = clickSpy;
    const createSpy = vi
      .spyOn(document, 'createElement')
      .mockImplementation((tag: string) => (tag === 'a' ? anchor : origCreate(tag)));

    const pdbBefore = gl.getContextAttributes()?.preserveDrawingBuffer;

    downloadConfiguratorPng(gl, scene, camera);

    expect(renderSpy).toHaveBeenCalledWith(scene, camera);
    expect(toDataSpy).toHaveBeenCalledWith('image/png');
    expect(anchor.download).toBe('configuration.png');
    expect(anchor.href).toBe(dataUrl);
    expect(clickSpy).toHaveBeenCalled();
    expect(gl.getContextAttributes()?.preserveDrawingBuffer).toBe(pdbBefore);

    createSpy.mockRestore();
    toDataSpy.mockRestore();
    renderSpy.mockRestore();
    gl.dispose();
  });
});
