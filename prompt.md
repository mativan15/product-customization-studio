# Product Customization Studio (3D Configurator)

## Description

Build a single-page product customization studio in TypeScript and React. Customers configure a demo physical product by manipulating a real-time Three.js scene: assign solid colors per surface region, apply bundled pattern textures per region, apply user-uploaded image textures per region, place custom text with selectable font size onto regions, and navigate the model with orbit rotation and zoom. A layer panel lists every customization as an ordered stack with reorder, visibility toggle, and delete. The total price updates from that layer list. A share action exports a PNG screenshot of the current 3D configuration. An order summary lists every active customization with a small thumbnail preview and exposes a checkout submission entry point that returns a deterministic stub result. Pattern files and the Inter font binary MUST reside in the repository paths defined under Expected Interface. The harness supplies those binaries before implementation begins per Current State. The running application MUST obey Data and network constraints.

## Current State

The repository contains no application source code beyond what you create. The task harness MUST place committed binary fixtures at `public/fonts/Inter-Regular.woff2`, `public/patterns/p1.png`, `public/patterns/p2.png`, and `public/patterns/p3.png` before you start. You MUST build the application against those fixture bytes. You MUST NOT replace those fixture files with different bytes obtained through network-backed retrieval as defined under Data and network constraints. Automated tests will be added later by a separate process. You MUST implement the application so that those tests can import the exported modules and components listed under Expected Interface without ambiguity.

## Required Implementation

### Toolchain and project shape

You MUST scaffold the application with Vite 5, React 18, and TypeScript 5. You MUST enable `strict` mode in `tsconfig.json`. You MUST install and use these runtime libraries only: `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`. You MUST NOT add additional runtime dependencies. The files `tsconfig.json`, `package.json`, and `index.html` are contractual artifacts. Their required fields and content are listed under Expected Interface.

You MUST declare exactly these keys inside `devDependencies` with non-empty semver strings: `vite`, `typescript`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`, `@types/three`. The `vite` declared range MUST resolve to major version `5`. The `typescript` declared range MUST resolve to major version `5`. You MUST NOT list any other key inside `devDependencies`.

### 3D product model and regions

You MUST model the demo product entirely in code as a single `<group>` in the React Three Fiber scene. You MUST use `THREE.BoxGeometry` meshes only. You MUST set every region mesh geometry to `args={[1, 1, 1]}` so each axis spans the inclusive local range from `-0.5` through `0.5`. You MUST use exactly three sibling meshes named by React Three Fiber `name` prop values `sole`, `upper`, and `accent`. You MUST set `userData.regionId` on the mesh named `sole` to `"sole"`. You MUST set `userData.regionId` on the mesh named `upper` to `"upper"`. You MUST set `userData.regionId` on the mesh named `accent` to `"accent"`. You MUST assign each mesh an initial `meshStandardMaterial` with `color` `#cccccc` and `metalness` `0` and `roughness` `0.8`. You MUST wrap the group in `<Bounds fit clip observe margin={1.2}>` from `@react-three/drei` so the product frames consistently on first paint.

### Lighting and environment

You MUST add one `directionalLight` with `position={[5, 10, 7.5]}`, `intensity` `1.1`, and `castShadow` `true`. You MUST add one `ambientLight` with `intensity` `0.35`. You MUST enable shadows on the canvas with `shadows` prop on `<Canvas>`.

### Camera and orbit controls

You MUST use `<OrbitControls>` from `@react-three/drei` attached to the default camera. You MUST set `enableDamping` `true`, `dampingFactor` `0.08`, `minDistance` `2`, `maxDistance` `12`, `maxPolarAngle` `Math.PI * 0.95`, and `target` `[0, 0.4, 0]`. You MUST prevent context menu on the canvas for right-drag orbit.

### Customization layer model

You MUST persist customization state in a React context provider defined in this codebase. You MUST represent each customization as a `CustomizationLayer` object stored in an array `layers` in stable creation order, then reordered by user actions. Each layer MUST have: `id` (string UUID v4 using `crypto.randomUUID()` in the browser), `kind` with literal union type `"color" | "pattern" | "image" | "text"`, `regionId` with literal union `"sole" | "upper" | "accent"`, `visible` (boolean, default `true`), `label` (human-readable string shown in the UI). Kind-specific fields MUST be:

- `color`: `hex` string matching `/^#[0-9a-fA-F]{6}$/`.
- `pattern`: `patternId` string with literal union `"p1" | "p2" | "p3"` referencing harness fixture files at `public/patterns/p1.png`, `public/patterns/p2.png`, `public/patterns/p3.png`. Each harness PNG MUST measure at least `256` pixels on the shorter side.
- `image`: `dataUrl` string produced only from the user-selected file in the browser using `FileReader.readAsDataURL`. `sourceFileName` string copied exactly from `File.name` at layer creation time. When the selected file has MIME type `image/png`, `dataUrl` MUST start with the literal prefix `data:image/png;base64,`. When the selected file has MIME type `image/jpeg`, `dataUrl` MUST start with the literal prefix `data:image/jpeg;base64,`.
- `text`: `content` string (non-empty after trim for valid creation), `fontSizePx` integer in the inclusive range `12` through `96`, `position` object with numeric fields `u` and `v` each in the inclusive range `0` through `1`, `rotationDeg` number in the inclusive range `-180` through `180`. Fields `u` and `v` parameterize placement on the local positive-Z box face defined under Text decal placement.

You MUST reject creation of a `text` layer when trimmed `content` length is `0`.

You MUST implement `addImageLayerFromFile(file: File)` so the new `image` layer receives `label` equal to the string `file.name`. You MUST implement `addImageLayerFromFile(file: File)` so the new `image` layer receives `sourceFileName` equal to the string `file.name`. You MUST NOT mutate `sourceFileName` after the layer is created. You MUST allow `setLayerField` to change `label` on `image` layers. You MUST implement `setLayerField` so it removes the property key `sourceFileName` from every incoming patch before applying remaining fields to the target layer. The layer panel MUST render the stored `sourceFileName` string for every `image` layer inside that layer’s row as visible text content so reviewers read the upload filename without opening the file picker again.

### Layer application rules to the 3D scene

You MUST iterate `layers` in ascending array index. You MUST ignore layers where `visible` is `false`. For each `regionId`, you MUST resolve `color` by taking the `hex` value from the last visible `color` layer targeting that region. If no visible `color` layer exists for a region, you MUST keep that region material color `#cccccc`. You MUST resolve `map` for `meshStandardMaterial` by scanning visible `pattern` layers and visible `image` layers targeting that region in ascending array index. The `map` value MUST come from the last visible matching layer in that combined scan. If that scan finds no matching layer, you MUST set `map` to `null`. You MUST use `TextureLoader` for pattern files from absolute URL paths `/patterns/p1.png`, `/patterns/p2.png`, `/patterns/p3.png`. You MUST load pattern textures with `useLoader` from `@react-three/fiber` so the loader cache reuses instances across re-renders. You MUST set texture `colorSpace` to `THREE.SRGBColorSpace` for albedo maps.

### Text decal placement

For each visible `text` layer you MUST mount exactly one `<Decal>` from `@react-three/drei` as a direct child of the `mesh` that owns the matching `regionId`. You MUST treat the receiving face as the box face where local coordinates satisfy `z = 0.5` before decal offset. You MUST set decal local position component `x` to `u - 0.5`. You MUST set decal local position component `y` to `v - 0.5`. You MUST set decal local position component `z` to `0.501`. You MUST orient the decal so its projection normal matches the parent mesh axis `positive Z`. You MUST apply in-plane rotation around that normal by `rotationDeg` expressed in degrees converted to radians with `THREE.MathUtils.degToRad`. You MUST set decal uniform scale on each axis to `(fontSizePx / 24) * 0.35`. You MUST implement decal surface color using a `CanvasTexture` created from a temporary `HTMLCanvasElement` drawing the `content` string with `fillStyle` `#111111`, centered text, and `font` string ``${fontSizePx}px Inter, sans-serif``. You MUST load the Inter font for the canvas by defining `@font-face` in `index.html` as specified under Expected Interface. The harness fixture at `public/fonts/Inter-Regular.woff2` is the authoritative Inter binary referenced by that `@font-face` rule.

### Layer panel UI

You MUST render the layer list in a dedicated panel component. Each row MUST show the layer `label`, a visibility toggle control, and a delete control. You MUST implement reordering with `@dnd-kit/sortable` vertical list only. Reordering MUST mutate only the `layers` array order. You MUST provide an “Add color”, “Add pattern”, “Add image”, and “Add text” control group. Adding a layer MUST append a new layer with a default: `color` uses `#ff0000` on region `sole`; `pattern` uses `patternId` `p1` on region `sole`; `image` opens a hidden `<input type="file" accept="image/png,image/jpeg">` and on change creates one `image` layer from the first selected file; `text` creates `content` `"HELLO"`, `fontSizePx` `24`, `position` `{ u: 0.5, v: 0.5 }`, `rotationDeg` `0` on region `sole`. You MUST provide inline editors for each kind in the panel: color uses `<input type="color">` bound to `hex`; pattern uses a `<select>` with three options `p1`, `p2`, `p3`; image rows MUST render the immutable `sourceFileName` string as visible text and MUST expose an editor for `label` separate from `sourceFileName`; text provides `<textarea>` for `content`, number input for `fontSizePx`, two range inputs for `u` and `v`, and number input for `rotationDeg`.

### Pricing

You MUST define base price `129.99` USD in `src/config/pricing.ts`. You MUST compute total price as base plus surcharges: each visible `color` layer adds `0`, each visible `pattern` layer adds `4.5`, each visible `image` layer adds `9`, each visible `text` layer adds `6`. You MUST format displayed price as `en-US` currency with `Intl.NumberFormat` using `style: "currency"`, `currency: "USD"`, `minimumFractionDigits: 2`, `maximumFractionDigits: 2`.

### React Three Fiber canvas composition

You MUST implement `ConfiguratorCanvas` so the `<Canvas>` component from `@react-three/fiber` receives a `gl` prop whose object includes `preserveDrawingBuffer: true` so the underlying `WebGLRenderer` is created with that WebGL context attribute from the first frame onward. You MUST merge that object with additional `gl` fields the implementation requires. You MUST accept prop `insideCanvas` with type `React.ReactNode`. You MUST render `insideCanvas` as a direct child of `<Canvas>` immediately after `<ProductScene layers={layers} />`. Descendants of `insideCanvas` MUST be allowed to call `useThree()` from `@react-three/fiber`. `StudioLayout` MUST render `ConfiguratorCanvas` with `insideCanvas` set to `<ConfiguratorCanvasOverlay />` exported from `src/components/ConfiguratorCanvasOverlay.tsx`.

### Share screenshot

You MUST produce a browser download of a PNG file named `configuration.png` whose image pixels reflect the current 3D configuration shown on the configurator WebGL canvas immediately before the download starts. The exported function `downloadConfiguratorPng` MUST accept the active `WebGLRenderer`, `Scene`, and `Camera` from the same React Three Fiber canvas instance. It MUST call `gl.render(scene, camera)`, then read `gl.domElement.toDataURL("image/png")`, then trigger a programmatic download with an `<a download>` element. You MUST NOT mutate `preserveDrawingBuffer` on the renderer after the WebGL context is created. You MUST rely on the construction-time `preserveDrawingBuffer: true` requirement from the React Three Fiber canvas composition section so readback succeeds in typical browsers.

### Order summary and checkout

You MUST render an order summary panel listing every layer where `visible` is `true`. Each row MUST show `label`, `kind`, `regionId`, and a `64` by `64` pixel thumbnail. Thumbnail rules: `color` thumbnails MUST be a solid `div` with background `hex`. `pattern` thumbnails MUST use `<img src="/patterns/{patternId}.png" width={64} height={64} alt="" />`. `image` thumbnails MUST use `<img src={dataUrl} width={64} height={64} alt="" />`. `text` thumbnails MUST render the first eight characters of `content` centered in a `64` by `64` `div` with `font-size` `10px` and `border` `1px solid #ccc`. You MUST provide a primary button labeled `Place order`. Clicking `Place order` MUST call the exported async function `submitOrder` with an `OrderPayload` value built from current state. `submitOrder` MUST return a `Promise` that resolves after `250` milliseconds to `{ orderId: "ORD-DEMO-001", totalUsd: <computed total> }` where `totalUsd` matches the same numeric total as the pricing function.

### Layout and accessibility

You MUST use a three-column layout on viewports `1024px` wide and wider: left column fixed width `320px` for layer panel, center flexible column for the `Canvas` with minimum height `520px`, right column fixed width `320px` for order summary. Below `1024px` width you MUST stack columns vertically in order: canvas, layers, summary. Interactive controls MUST include visible `:focus` styles. The `Canvas` container MUST have `aria-label` value `Product 3D view`.

### Data and network constraints

Network-backed retrieval means transmitting a request from the user agent to a remote host over the network stack to obtain off-origin bytes, off-origin streaming event feeds, off-origin command sockets. The running application MUST NOT perform network-backed retrieval after the initial document load completes. The running application MUST NOT call `fetch`. The running application MUST NOT instantiate `XMLHttpRequest` for network I/O. The running application MUST NOT construct a `WebSocket`. The running application MUST NOT construct an `EventSource`. The running application MUST NOT call `navigator.sendBeacon`. The running application MUST NOT assign a remote absolute URL to `<img src>`. The running application MUST NOT assign a remote absolute URL to `<script src>`. The running application MUST NOT assign a remote absolute URL to `<link href>`. The running application MUST NOT assign a remote absolute URL to `<iframe src>`. The running application MUST NOT assign a remote absolute URL to `new Worker()`. The running application MUST NOT assign a remote absolute URL to `import()` dynamic module targets. The running application MUST NOT insert `<script>` elements whose `src` resolves to a remote origin. The running application MUST NOT use CSS `@import` pointing at a remote origin. The running application MUST NOT set `@font-face` `src` to a remote origin. The running application MUST NOT open `RTCPeerConnection` to a remote peer. You MUST NOT use browser `alert` for primary flows.

## Expected Interface

### Repository and toolchain contract

#### Entry 1

Path: `tsconfig.json`

Name: `compilerOptions.strict`

Type: JSON configuration field

Input: n/a

Output: boolean literal `true`

Description: The `compilerOptions` object in `tsconfig.json` MUST include `"strict": true`. The JSON structure MUST allow automated parsers to read `compilerOptions.strict` as boolean `true`.

#### Entry 2

Path: `package.json`

Name: `dependencies`

Type: JSON object field

Input: n/a

Output: object

Description: The `dependencies` object MUST contain exactly these keys with non-empty semver strings: `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`. The `dependencies` object MUST NOT list keys outside that enumerated set. The JSON structure MUST allow automated parsers to enumerate the `dependencies` key set.

#### Entry 3

Path: `package.json`

Name: `devDependencies`

Type: JSON object field

Input: n/a

Output: object

Description: The `devDependencies` object MUST contain exactly these keys with non-empty semver strings: `vite`, `typescript`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`, `@types/three`. The `devDependencies` object MUST NOT list keys outside that enumerated set. The `vite` declared range MUST resolve to major version `5`. The `typescript` declared range MUST resolve to major version `5`. The JSON structure MUST allow automated parsers to enumerate the `devDependencies` key set.

#### Entry 4

Path: `index.html`

Name: root HTML document

Type: static HTML file

Input: n/a

Output: UTF-8 text

Description: The file MUST include a `<div id="root"></div>`. The file MUST include `<script type="module" src="/src/main.tsx"></script>` referencing the Vite entry. The file MUST include a `<style>` element that contains an `@font-face` rule assigning CSS `font-family` name `Inter` with `src` using `url("/fonts/Inter-Regular.woff2")` and `format("woff2")`. The file text MUST be parseable as UTF-8. The listed substrings MUST appear so automated text checks can validate the contract.

### Exported configuration and pricing

#### Entry 5

Path: `src/config/pricing.ts`

Name: `BASE_PRICE_USD`

Type: constant

Input: none

Output: `number`

Description: Exports the literal numeric value `129.99`. Tests read this constant to assert pricing baselines.

#### Entry 6

Path: `src/config/pricing.ts`

Name: `SURCHARGE_USD`

Type: constant

Input: none

Output: `Record<"pattern" | "image" | "text", number>`

Description: Exports fixed surcharge map with numeric values `pattern: 4.5`, `image: 9`, `text: 6`. Tests assert these keys and values exactly.

#### Entry 7

Path: `src/config/pricing.ts`

Name: `calculateTotalUsd`

Type: function

Input: `layers: ReadonlyArray<{ kind: "color" | "pattern" | "image" | "text"; visible: boolean }>`

Output: `number`

Description: Returns base price plus surcharges for every input element where `visible` is `true`, using `BASE_PRICE_USD` and `SURCHARGE_USD`. Ignores `color` surcharges. Returns the same numeric result as the UI displays before formatting.

### Exported domain types

#### Entry 8

Path: `src/types/configurator.ts`

Name: `CustomizationLayer`

Type: interface (exported)

Input: none

Output: n/a (type-only)

Description: Declares the full discriminated union shape for all layer kinds and fields named in Required Implementation. The `image` variant MUST list `dataUrl` and `sourceFileName`. Tests import this type to construct fixtures.

#### Entry 9

Path: `src/types/configurator.ts`

Name: `OrderPayload`

Type: interface (exported)

Input: none

Output: n/a (type-only)

Description: Declares serializable checkout payload containing `layers` array snapshot of visible layers with all fields required for order fulfillment including `sourceFileName` on every `image` entry, `totalUsd` number, and `currency` literal `"USD"`.

### Checkout API

#### Entry 10

Path: `src/lib/checkout.ts`

Name: `submitOrder`

Type: function

Input: `payload: OrderPayload`

Output: `Promise<{ orderId: string; totalUsd: number }>`

Description: Waits `250` ms, resolves with `orderId` string `ORD-DEMO-001` and `totalUsd` equal to `payload.totalUsd`. Performs no network I/O.

### Screenshot utility

#### Entry 11

Path: `src/lib/screenshot.ts`

Name: `downloadConfiguratorPng`

Type: function

Input: `gl: import("three").WebGLRenderer`, `scene: import("three").Scene`, `camera: import("three").Camera`

Output: `void`

Description: Calls `gl.render(scene, camera)`, reads `gl.domElement.toDataURL("image/png")`, triggers a programmatic download named `configuration.png`. Does not mutate `preserveDrawingBuffer`. Assumes the `WebGLRenderer` was constructed with `preserveDrawingBuffer: true` per Required Implementation. Throws no exceptions when called during an active frame loop.

### React context provider

#### Entry 12

Path: `src/context/ConfiguratorContext.tsx`

Name: `ConfiguratorProvider`

Type: React component

Input: `props: { children: React.ReactNode }`

Output: `JSX.Element`

Description: Mounts provider that supplies layer state and mutation callbacks to descendants. Initial `layers` array is empty.

#### Entry 13

Path: `src/context/ConfiguratorContext.tsx`

Name: `useConfigurator`

Type: function (hook)

Input: none

Output: `{ layers: CustomizationLayer[]; addColorLayer: () => void; addPatternLayer: () => void; addImageLayerFromFile: (file: File) => void; addTextLayer: () => void; setLayerField: (id: string, patch: Partial<CustomizationLayer>) => void; removeLayer: (id: string) => void; reorderLayers: (activeId: string, overId: string) => void; toggleLayerVisible: (id: string) => void; totalUsd: number; }`

Description: Returns current `layers` sorted in array order, mutation functions with behavior defined in Required Implementation, and `totalUsd` from `calculateTotalUsd`. The function `addImageLayerFromFile` MUST create `image` layers whose `label` string equals `file.name` and whose `sourceFileName` string equals `file.name`. Throws a descriptive error when called outside `ConfiguratorProvider`.

#### Entry 14

Path: `src/context/ConfiguratorContext.tsx`

Name: `buildOrderPayload`

Type: function

Input: `layers: CustomizationLayer[]`

Output: `OrderPayload`

Description: Pure function constructing checkout payload from the full layer list, including only `visible` layers in field `layers`, computing `totalUsd` via `calculateTotalUsd` on the full list, setting `currency` to `"USD"`. Every retained `image` entry MUST copy `sourceFileName` from state into the payload snapshot.

### 3D view component

#### Entry 15

Path: `src/components/ProductScene.tsx`

Name: `ProductScene`

Type: React component

Input: `props: { layers: CustomizationLayer[] }`

Output: `JSX.Element`

Description: Renders the Three.js group with meshes `sole`, `upper`, `accent`, applies materials per layer rules, mounts `OrbitControls` with mandated props, mounts lights, mounts `Decal` children per visible `text` layers following Text decal placement in Required Implementation. Exposes no imperative handle.

### UI components

#### Entry 16

Path: `src/components/ConfiguratorCanvas.tsx`

Name: `ConfiguratorCanvas`

Type: React component

Input: `props: { layers: CustomizationLayer[]; insideCanvas: React.ReactNode }`

Output: `JSX.Element`

Description: Renders `<Canvas shadows>` from `@react-three/fiber` with `camera` `{ fov: 45, position: [3.2, 2.2, 4.5], near: 0.1, far: 200 }`, `gl` prop object that includes `preserveDrawingBuffer: true` merged with additional `gl` fields the implementation requires, first child `<ProductScene layers={layers} />`, second child `insideCanvas`. The DOM wrapper around `<Canvas>` satisfies the `aria-label` `Product 3D view` requirement from Required Implementation.

#### Entry 17

Path: `src/components/LayerPanel.tsx`

Name: `LayerPanel`

Type: React component

Input: none

Output: `JSX.Element`

Description: Consumes `useConfigurator`. Renders sortable list, add buttons, per-kind editors, visibility toggles, delete buttons. For `image` layers renders visible `sourceFileName` text per Required Implementation. Uses `@dnd-kit` sensors restricted to pointer and keyboard as provided by the library defaults.

#### Entry 18

Path: `src/components/OrderSummaryPanel.tsx`

Name: `OrderSummaryPanel`

Type: React component

Input: none

Output: `JSX.Element`

Description: Consumes `useConfigurator`. Renders visible layer rows with mandated thumbnails and `Place order` button that calls `submitOrder(buildOrderPayload(layers))`.

#### Entry 19

Path: `src/components/ShareButton.tsx`

Name: `ShareButton`

Type: React component

Input: `props: { gl: import("three").WebGLRenderer; scene: import("three").Scene; camera: import("three").Camera }`

Output: `JSX.Element`

Description: Renders a `<button type="button">` with visible text `Share image`. On click calls `downloadConfiguratorPng(props.gl, props.scene, props.camera)`.

#### Entry 20

Path: `src/components/ConfiguratorCanvasOverlay.tsx`

Name: `ConfiguratorCanvasOverlay`

Type: React component

Input: none

Output: `JSX.Element`

Description: MUST render only inside a `@react-three/fiber` `<Canvas>` tree. Calls `useThree()` from `@react-three/fiber` to read `gl`, `scene`, and `camera`. Renders `<Html transform={false}>` from `@react-three/drei` as the root element. Places `ShareButton` inside that `Html` subtree, passing `gl`, `scene`, and `camera` from `useThree()` into `ShareButton`. This component is the sole bridge between the WebGL canvas context and the share control mandated by Required Implementation.

#### Entry 21

Path: `src/components/StudioLayout.tsx`

Name: `StudioLayout`

Type: React component

Input: none

Output: `JSX.Element`

Description: Consumes `useConfigurator` to read `layers`. Renders the full studio chrome with the responsive column rules from Required Implementation. Embeds `LayerPanel`, `OrderSummaryPanel`, and `ConfiguratorCanvas` with `layers` from the hook and `insideCanvas={<ConfiguratorCanvasOverlay />}`. Does not call `useThree()` because `StudioLayout` sits outside `<Canvas>`.

#### Entry 22

Path: `src/App.tsx`

Name: `App`

Type: React component

Input: none

Output: `JSX.Element`

Description: Wraps `StudioLayout` with `ConfiguratorProvider`. Serves as the root application component referenced by `src/main.tsx`.

#### Entry 23

Path: `src/main.tsx`

Name: default bootstrap

Type: module side effect

Input: none

Output: none

Description: Calls `createRoot` on `#root`, renders `<StrictMode><App /></StrictMode>`.

### Static assets (contract paths)

#### Entry 24

Path: `public/patterns/p1.png`

Name: file asset

Type: static file

Input: none

Output: binary PNG

Description: Harness-supplied albedo pattern texture used by `patternId` `p1`.

#### Entry 25

Path: `public/patterns/p2.png`

Name: file asset

Type: static file

Input: none

Output: binary PNG

Description: Harness-supplied albedo pattern texture used by `patternId` `p2`.

#### Entry 26

Path: `public/patterns/p3.png`

Name: file asset

Type: static file

Input: none

Output: binary PNG

Description: Harness-supplied albedo pattern texture used by `patternId` `p3`.

#### Entry 27

Path: `public/fonts/Inter-Regular.woff2`

Name: file asset

Type: static file

Input: none

Output: binary WOFF2

Description: Harness-supplied WOFF2 font bytes referenced by `index.html` `@font-face` rule family name `Inter`.

## Deliverables / Acceptance Criteria

You MUST commit a runnable Vite React TypeScript application that installs with `npm install` and starts with `npm run dev` without errors. You MUST satisfy every behavioral rule in Required Implementation. You MUST implement every file path and exported symbol named in Expected Interface. The harness supplies the four binary fixtures listed in Current State. Your submission MUST keep those files present at `public/patterns/p1.png`, `public/patterns/p2.png`, `public/patterns/p3.png`, and `public/fonts/Inter-Regular.woff2` without replacing them through network-backed retrieval. Automated tests and review automation MUST treat `tsconfig.json`, `package.json`, and `index.html` as contract targets matching Entries 1 through 4. Automated tests MUST be able to import `calculateTotalUsd`, `buildOrderPayload`, `submitOrder`, `ConfiguratorCanvasOverlay`, and the `CustomizationLayer` type from the paths in this document. Automated tests MUST be able to import and render `App` as the root component because `App` composes `ConfiguratorProvider` per Entry 22. The implementation MUST keep those import paths and export names stable.
