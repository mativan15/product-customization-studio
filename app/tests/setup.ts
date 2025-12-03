import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import * as GLExports from 'webgl-constants';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});

/**
 * R3F Canvas uses react-use-measure: ResizeObserver only triggers a re-read via
 * getBoundingClientRect() (entry sizes are ignored). JSDOM returns 0×0 rects, so the GL subtree
 * never mounts unless we stub a non-zero box.
 */
const origGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;
HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
  const r = origGetBoundingClientRect.call(this);
  if (r.width === 0 && r.height === 0) {
    return new DOMRect(0, 0, 800, 600);
  }
  return r;
};

class ResizeObserverMock {
  private readonly callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  observe(target: Element): void {
    /* Sync so useMeasure updates in the same commit as observe(); deferred RO left R3F rect at 0×0 until after act. */
    this.callback([], this as unknown as ResizeObserver);
  }

  unobserve(): void {}

  disconnect(): void {}
}

globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

/** Map GL_* exports to WebGL-style property names (e.g. GL_VERSION → VERSION). */
const glEnums: Record<string, number> = {};
for (const [key, val] of Object.entries(GLExports)) {
  if (key.startsWith('GL_') && typeof val === 'number') {
    glEnums[key.slice(3)] = val;
  }
}

/** Minimal WebGL stubs so three.js can create a renderer in jsdom. */
function stubGl(): WebGLRenderingContext {
  const tex = {} as WebGLTexture;
  const buf = {} as WebGLBuffer;
  const rb = {} as WebGLRenderbuffer;
  const fb = {} as WebGLFramebuffer;
  const sh = {} as WebGLShader;
  const prog = {} as WebGLProgram;
  const ua = {} as WebGLActiveInfo;
  const canvas = document.createElement('canvas');

  const G = glEnums;

  const stub = {
    ...glEnums,
    canvas,
    drawingBufferWidth: 300,
    drawingBufferHeight: 150,
    getParameter(p: number): ReturnType<WebGLRenderingContext['getParameter']> {
      if (p === G.VERSION) return 'WebGL 1.0 (Stub)';
      if (p === G.SHADING_LANGUAGE_VERSION) return 'WebGL GLSL ES 1.0 (Stub)';
      if (p === G.MAX_COMBINED_TEXTURE_IMAGE_UNITS) return 32;
      if (p === G.MAX_TEXTURE_IMAGE_UNITS) return 16;
      if (p === G.MAX_VERTEX_TEXTURE_IMAGE_UNITS) return 16;
      if (p === G.MAX_TEXTURE_SIZE) return 4096;
      if (p === G.MAX_CUBE_MAP_TEXTURE_SIZE) return 4096;
      if (p === G.MAX_VERTEX_ATTRIBS) return 16;
      if (p === G.MAX_VERTEX_UNIFORM_VECTORS) return 4096;
      if (p === G.MAX_VARYING_VECTORS) return 30;
      if (p === G.MAX_FRAGMENT_UNIFORM_VECTORS) return 4096;
      if (p === G.MAX_SAMPLES) return 4;
      if (p === G.MAX_UNIFORM_BUFFER_BINDINGS) return 24;
      if (p === G.SCISSOR_BOX) return new Int32Array([0, 0, 300, 150]);
      if (p === G.VIEWPORT) return new Int32Array([0, 0, 300, 150]);
      if (p === G.IMPLEMENTATION_COLOR_READ_FORMAT) return G.RGBA;
      if (p === G.IMPLEMENTATION_COLOR_READ_TYPE) return G.UNSIGNED_BYTE;
      return null;
    },
    getExtension: () => null,
    getSupportedExtensions: () => [],
    createTexture: () => tex,
    bindTexture: () => {},
    texImage2D: () => {},
    texImage3D: () => {},
    texParameteri: () => {},
    createBuffer: () => buf,
    bindBuffer: () => {},
    bufferData: () => {},
    enable: () => {},
    disable: () => {},
    blendEquation: () => {},
    blendFuncSeparate: () => {},
    blendFunc: () => {},
    depthFunc: () => {},
    depthMask: () => {},
    depthRange: () => {},
    stencilMask: () => {},
    stencilFunc: () => {},
    stencilOp: () => {},
    colorMask: () => {},
    cullFace: () => {},
    frontFace: () => {},
    lineWidth: () => {},
    polygonOffset: () => {},
    scissor: () => {},
    viewport: () => {},
    clear: () => {},
    clearColor: () => {},
    clearDepth: () => {},
    clearStencil: () => {},
    createFramebuffer: () => fb,
    bindFramebuffer: () => {},
    framebufferTexture2D: () => {},
    createRenderbuffer: () => rb,
    bindRenderbuffer: () => {},
    renderbufferStorage: () => {},
    framebufferRenderbuffer: () => {},
    createShader: () => sh,
    shaderSource: () => {},
    compileShader: () => {},
    getShaderParameter: () => true,
    getProgramParameter(_program: WebGLProgram | null, pname: number): boolean | number {
      if (pname === G.ACTIVE_UNIFORMS) return 0;
      if (pname === G.ACTIVE_ATTRIBUTES) return 0;
      if (pname === G.LINK_STATUS) return true;
      if (pname === G.VALIDATE_STATUS) return true;
      return true;
    },
    createProgram: () => prog,
    attachShader: () => {},
    linkProgram: () => {},
    useProgram: () => {},
    getAttribLocation: () => 0,
    getUniformLocation: () => ({} as WebGLUniformLocation),
    uniform1f: () => {},
    uniform1i: () => {},
    uniform2f: () => {},
    uniform3f: () => {},
    uniform4f: () => {},
    uniformMatrix3fv: () => {},
    uniformMatrix4fv: () => {},
    vertexAttribPointer: () => {},
    enableVertexAttribArray: () => {},
    drawArrays: () => {},
    drawElements: () => {},
    /* three.js reports isWebGL2: true and always uses VAO APIs */
    createVertexArray: () => ({}) as WebGLVertexArrayObject,
    bindVertexArray: () => {},
    deleteVertexArray: () => {},
    drawBuffers: () => {},
    pixelStorei: () => {},
    activeTexture: () => {},
    deleteTexture: () => {},
    deleteBuffer: () => {},
    deleteProgram: () => {},
    deleteShader: () => {},
    deleteFramebuffer: () => {},
    deleteRenderbuffer: () => {},
    isContextLost: () => false,
    getContextAttributes: () => ({
      alpha: true,
      antialias: true,
      depth: true,
      desynchronized: false,
      failIfMajorPerformanceCaveat: false,
      powerPreference: 'default',
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      stencil: false,
      xrCompatible: false,
    }),
    getShaderInfoLog: () => '',
    getProgramInfoLog: () => '',
    getError: () => 0,
    readPixels: () => {},
    checkFramebufferStatus: () => 36053,
    getAttribLocationActive: () => 0,
    getActiveAttrib: () => ua,
    getActiveUniform: () => ua,
    getShaderPrecisionFormat: () => ({
      rangeMin: 127,
      rangeMax: 127,
      precision: 23,
    }),
  } as unknown as WebGLRenderingContext;

  return stub;
}

/** JSDOM often has no real 2D context; ProductScene TextDecal uses canvas 2d for decals. */
function stubCanvas2D(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  return {
    canvas,
    fillStyle: '',
    strokeStyle: '',
    fillRect: () => {},
    clearRect: () => {},
    getImageData: () => new ImageData(new Uint8ClampedArray(4), 1, 1),
    putImageData: () => {},
    drawImage: () => {},
    save: () => {},
    restore: () => {},
    beginPath: () => {},
    closePath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    arc: () => {},
    fill: () => {},
    stroke: () => {},
    fillText: () => {},
    measureText: () => ({ width: 100 }),
    translate: () => {},
    scale: () => {},
    rotate: () => {},
    setTransform: () => {},
    font: '',
    textAlign: 'center',
    textBaseline: 'middle',
    createLinearGradient: () => ({ addColorStop: () => {} }) as unknown as CanvasGradient,
    createPattern: () => null,
  } as unknown as CanvasRenderingContext2D;
}

if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon !== 'function') {
  Object.defineProperty(navigator, 'sendBeacon', {
    configurable: true,
    writable: true,
    value: () => true,
  });
}

const origGetContext = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (
  this: HTMLCanvasElement,
  type: string,
  ...rest: unknown[]
) {
  if (type === 'webgl' || type === 'experimental-webgl' || type === 'webgl2') {
    return stubGl() as unknown as RenderingContext;
  }
  if (type === '2d' || type === '2D') {
    try {
      const ctx = origGetContext.apply(this, [type, ...rest] as never);
      const c2d = ctx as CanvasRenderingContext2D | null;
      if (c2d && typeof c2d.fillText === 'function') return ctx;
    } catch {
      /* JSDOM throws "Not implemented" without the canvas npm package */
    }
    return stubCanvas2D(this) as unknown as RenderingContext;
  }
  return origGetContext.apply(this, [type, ...rest] as never);
};
