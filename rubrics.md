| Index | Title | Weight | Dimension |
| ---: | --- | ---: | --- |
| 1 | At viewport widths of 1024px and wider, the studio uses a 320px-wide layer column, a flexible center column whose canvas area honors the minimum height from Required Implementation, and a 320px-wide order summary column. | 5 | instruction_following |
| 2 | At viewport widths below 1024px, the studio stacks the canvas first, the layer panel second, and the order summary third. | 5 | instruction_following |
| 3 | Interactive controls expose clearly visible keyboard focus styling. | 5 | instruction_following |
| 4 | The DOM wrapper for the React Three Fiber canvas exposes the `aria-label` value `Product 3D view` as specified in Required Implementation. | 5 | instruction_following |
| 5 | The product `<group>` is wrapped in `<Bounds fit clip observe margin={1.2}>` from `@react-three/drei` so initial framing stays consistent on first paint. | 5 | instruction_following |
| 6 | `StudioLayout` renders `ConfiguratorCanvas` with `insideCanvas` set to `<ConfiguratorCanvasOverlay />`, and `ConfiguratorCanvasOverlay` calls `useThree()`, renders `<Html transform={false}>`, and supplies `ShareButton` with `gl`, `scene`, and `camera` from `useThree()`, per Expected Interface. | 5 | instruction_following |
| 7 | `OrbitControls` is attached to the default camera with `enableDamping` set to `true` and `dampingFactor` set to `0.08`. | 5 | instruction_following |
| 8 | `OrbitControls` sets `minDistance` to `2` and `maxDistance` to `12`. | 5 | instruction_following |
| 9 | `OrbitControls` sets `maxPolarAngle` to `Math.PI * 0.95` and `target` to `[0, 0.4, 0]`. | 5 | instruction_following |
| 10 | For each visible text layer, exactly one `<Decal>` from `@react-three/drei` is mounted, and each such `<Decal>` is a direct child of the mesh whose `userData.regionId` equals the layer’s `regionId`. | 5 | instruction_following |
| 11 | Each text decal’s local position uses `x = u - 0.5`, `y = v - 0.5`, and `z = 0.501` from the layer’s `position` fields and the positive-Z face rule in Required Implementation. | 5 | instruction_following |
| 12 | Each text decal is oriented so its projection normal matches the parent mesh’s positive local Z axis, and in-plane rotation uses `THREE.MathUtils.degToRad` applied to the layer’s `rotationDeg` value in degrees. | 5 | instruction_following |
| 13 | Each text decal uses uniform scale on every axis equal to `(fontSizePx / 24) * 0.35`. | 5 | instruction_following |
| 14 | Color layer order-summary thumbnails are 64 by 64 pixels and use a solid element whose background color equals the layer `hex` value. | 5 | instruction_following |
| 15 | Pattern layer order-summary thumbnails are 64 by 64 pixel `<img>` elements whose `src` is `/patterns/p1.png`, `/patterns/p2.png`, or `/patterns/p3.png` according to the layer `patternId`, with `width` and `height` set to `64`. | 5 | instruction_following |
| 16 | Image layer order-summary thumbnails are 64 by 64 pixel `<img>` elements with `src` equal to the layer `dataUrl` and `width` and `height` set to `64`. | 5 | instruction_following |
| 17 | Text layer order-summary thumbnails are 64 by 64 pixel elements that show the first eight characters of `content` centered, use `font-size` `10px`, and use `border` `1px solid #ccc`. | 5 | instruction_following |
| 18 | Each layer panel row renders the layer `label` as visible text content. | 5 | instruction_following |
| 19 | Each layer panel row includes a visibility control that toggles the layer’s `visible` boolean. | 5 | instruction_following |
| 20 | Each layer panel row includes a delete control that removes that layer from the `layers` array. | 5 | instruction_following |
| 21 | Color layers expose an inline `<input type="color">` bound to the layer `hex` field. | 5 | instruction_following |
| 22 | Pattern layers expose an inline `<select>` with exactly three options `p1`, `p2`, and `p3` bound to `patternId`. | 5 | instruction_following |
| 23 | Image layer rows render the stored `sourceFileName` string as visible text in the row. | 5 | instruction_following |
| 24 | Image layer rows expose an inline editor for the `label` field, separate from the displayed `sourceFileName` text. | 5 | instruction_following |
| 25 | Text layers expose inline editors consisting of a `<textarea>` for `content`, a number input for `fontSizePx`, two range inputs for `u` and `v`, and a number input for `rotationDeg`. | 5 | instruction_following |
| 26 | Pattern albedo textures for `/patterns/p1.png`, `/patterns/p2.png`, and `/patterns/p3.png` are loaded through `useLoader` from `@react-three/fiber` so the loader cache reuses texture instances across renders. | 5 | code_efficiency |

## Positive grading checks

| Index | Grading check (brief) |
| ---: | --- |
| 1 | Desktop layout shows 320px panels and a flexible center with the required minimum canvas height. |
| 2 | Narrow viewports stack canvas, then layers, then order summary. |
| 3 | Focus states are easy to see on interactive controls. |
| 4 | Canvas wrapper has `aria-label` `Product 3D view`. |
| 5 | Product uses Drei `Bounds` with `fit`, `clip`, `observe`, and `margin={1.2}`. |
| 6 | Share flows through `ConfiguratorCanvasOverlay`, `Html transform={false}`, and `ShareButton` fed from `useThree()`. |
| 7 | Orbit uses damping on with `dampingFactor` `0.08`. |
| 8 | Orbit distance limits are `minDistance` 2 and `maxDistance` 12. |
| 9 | Orbit uses `maxPolarAngle` `Math.PI * 0.95` and `target` `[0, 0.4, 0]`. |
| 10 | Each visible text layer has one `Decal` on the correct region mesh. |
| 11 | Text decals use `x = u - 0.5`, `y = v - 0.5`, `z = 0.501`. |
| 12 | Text decals face +Z and rotate in-plane with `degToRad(rotationDeg)`. |
| 13 | Text decals scale uniformly by `(fontSizePx / 24) * 0.35` on all axes. |
| 14 | Color thumbnails are 64×64 solids matching layer `hex`. |
| 15 | Pattern thumbnails are 64×64 images pointing at the correct `/patterns/p*.png` for `patternId`. |
| 16 | Image thumbnails are 64×64 images using the layer `dataUrl`. |
| 17 | Text thumbnails are 64×64 with first eight characters, 10px type, and 1px `#ccc` border. |
| 18 | Every layer row shows the layer `label` as visible text. |
| 19 | Every layer row has a working visibility toggle. |
| 20 | Every layer row has delete that drops the layer from `layers`. |
| 21 | Color layers include a color input bound to `hex`. |
| 22 | Pattern layers include a three-option select bound to `patternId`. |
| 23 | Image rows show `sourceFileName` as visible text. |
| 24 | Image rows edit `label` separately from `sourceFileName`. |
| 25 | Text layers expose textarea, font size, u/v ranges, and rotation inputs. |
| 26 | Pattern textures load via Fiber `useLoader` for shared caching. |
