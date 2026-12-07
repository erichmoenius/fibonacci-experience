# THEME06-SEVEN-KNOWLEDGE-GATEWAYS-v0.1 — GREEN

**Later accepted extension:** [FIBONACCI-FULL-CIRCLE-v1](fibonacci-full-circle-v1.md)
records the completed circular Journeys. The original gallery-only checkpoint
below remains preserved: its non-interactive 07 at 7/7 was subsequently extended
to the accepted short-LMB Journey to Space, with progress reset only after
successful completion. Its earlier test results remain historical stage evidence.

**Owner accepted and frozen: 2026-12-07 (Europe/Berlin). Development stopped.**

The owner accepts Step 01 (anatomical gateways) and Step 02 (gallery
integration). This is a working-tree checkpoint, not a Git commit or tag.
This freeze changes documentation only. No source changes, additional tests,
builds, commits, pushes or deployments were performed for this freeze.
All existing GREEN systems, including the accepted Theme 06 model,
Bass/Mid/High audio, Reference Blob, RMB rotation, LMB flight, wheel navigation
and all other themes, remain preserved.

## Accepted anatomical gateway positions

Left/right means **the figure's anatomical left/right**: its left appears on
the viewer's right in the front view. Attachments are computed from the actual
`public/models/digital_vitruvian_v01.glb` anatomical surface vertices, not from
the circle or square. The original 17 authored meshes remain present.

The following baseline anchor coordinates were recorded by the Step 01 smoke
test, rounded to six decimals. Coordinates are local to
`VitruvianKnowledgeGateways`, inside `VitruvianBassBody`; they are not world
coordinates or independently authored marker positions.

| Gateway | Category | Anatomical attachment | Color | Baseline anchor (x, y, z) |
| --- | --- | --- | --- | --- |
| 01 | Microcosmos | Abdomen | Red `#ff3535` | (0.017793, 0.133159, 0.119988) |
| 02 | Structures | Pelvis | Orange `#ff931f` | (0.001120, -0.039591, 0.047474) |
| 03 | Technology Old | Upper left hand | Yellow `#ffe234` | (0.778395, 0.845244, 0.064836) |
| 04 | Technology New | Upper right hand | Green `#50ed65` | (-0.777613, 0.845284, 0.064839) |
| 05 | AI/IT | Brain | Cyan `#26efff` | (0.000283, 0.901753, 0.130662) |
| 06 | Logos | Extended right hand | Blue `#4278ff` | (-0.830545, 0.571166, 0.071061) |
| 07 | Return to Origin | Heart | Dormant grey `#858b96` | (0.079851, 0.467584, 0.130481) |
| 08 | (Bio-)Tech | Extended left hand | Violet `#bb65ff` | (0.835814, 0.570334, 0.075100) |

03/04 use the separate `Anatomy_•_L_raised_arm` and
`Anatomy_•_R_raised_arm` meshes. The remaining anchors use
`Anatomy_•_horizontal_arms_+_close_legs`. The loader sanitizes spaces to
underscores. Runtime metadata retains the source mesh and selected vertex index.

Placement selects the nearest vertex to anatomical height/palm targets, with
a front-surface depth preference. Body height targets are 0.575 (abdomen),
0.47 (pelvis), 0.95 (brain), 0.77 (extended hands) and 0.74 (heart); the heart's
lateral target is 0.035 body heights. Hand x targets use 0.86 times the signed
mesh extremum; raised-hand y targets use 0.78 of the respective mesh height.

All markers share the existing RMB rotation and uniform Bass expansion
hierarchy. Circle/square remain outside Bass expansion. Theme 05's shared
core/stem geometry and canvas-sprite approach is reused: a short forward stem
and dark, camera-facing numbered badge separate each marker from the wireframe.
Badges use render order 4 with depth testing/writing disabled. Their nominal
local size is 0.145 square, at z offset 0.09 from the anatomical anchor.

## Accepted gallery navigation and inventory

Keyboard **6** / internal theme key `molecular` opens Theme 06.
`VitruvianGalleryInteraction` follows Theme 05's thin adapter architecture,
inheriting the existing `EarthGalleryInteraction` pointer, inspection, zoom,
return and disposal behavior. It reuses `HumanGalleryRoom` and
`CitiesGalleryControls`; gallery configuration is in
`src/config/vitruvianGalleries.js`. The shared placeholder room gained only an
optional footer label, whose default remains `HUMAN` for Theme 05.

| Gateway | Gallery ID | Local placeholder images |
| --- | --- | --- |
| 01 | `vitruvian-microcosmos` | 25 |
| 02 | `vitruvian-structures` | 25 |
| 03 | `vitruvian-technology-old` | 25 |
| 04 | `vitruvian-technology-new` | 25 |
| 05 | `vitruvian-ai-it` | 25 |
| 06 | `vitruvian-logos` | 25 |
| 08 | `vitruvian-bio-tech` | 25 |
| **Total** | **7 galleries** | **175** |

These are locally generated 384 × 240 canvas images, not downloaded photos or
175 image files on disk. Each gallery has 25 distinct textures/materials,
numbered 01–25, with its category, accent color and `VITRUVIAN` footer.
Logical image paths are `<gallery-id>/placeholder-01` through
`<gallery-id>/placeholder-25`. Rooms are created lazily, cached per active
theme instance, and disposed on theme exit. They use the existing `SPHERICAL`
layout and factory controls: Picture Size 100%, Gap 12%, Radius offset 0;
existing per-gallery saved layout settings may override these defaults.

- A short LMB release on the same badge enters its gallery: maximum 350 ms,
  movement below `min(6 px, freeFlight.dragThreshold)`, and camera displacement
  no greater than 0.08 units. RMB, long holds, drags and invalid destinations
  do not enter. Existing flight activity guards remain in effect. Entry is
  restricted to Explore, outside Journey and transit.
- Selection raycasts the visible numbered sprites without large torso entry
  halos. During gallery inspection the Vitruvian rotation subtree is hidden.
  The existing room placement/inspection handoff, drag-to-look, optical wheel
  zoom, layout controls and photo lightbox are reused.
- A short photo click opens image inspection. Escape first closes an open
  lightbox; Escape from the room or **Back to Vitruvian** returns to the figure.
- Return restores the saved camera position/heading through the existing
  camera director, restores optical FOV, and explicitly restores the saved
  Vitruvian rotation and RMB rotation target. It clears rotation dragging.
  Theme exit instead uses disposal and the next theme's camera handoff.

## Session visit tracking and gateway 07 unlock

Progress is a module-scoped in-memory Set of gallery numbers. It survives
Theme 06 destruction/re-entry within the current page runtime, but resets on
page reload/new runtime. It is not written to localStorage or the root GUI
preset. Gallery layout presets are separate from visit progress.

A successful entry requires the inherited open flow to succeed and all 25
local placeholders to be ready. Only a subsequent normal gallery return adds
its number to the Set. Entry alone, closing a lightbox, rejected entry or
leaving the theme while inside a gallery does not add a visit. Repeated returns
to the same gallery leave progress unchanged. Viewing every image is not required.

The seven required unique numbers are **01, 02, 03, 04, 05, 06 and 08**.
The Explore status displays `Knowledge gateways · n / 7`. Before all seven
completed visits, 07 has a muted grey badge with a dashed border. After the
seventh successful return, it changes to warm gold `#ffd567`, a solid glowing
border and brighter digits; the status adds `Return to Origin energized`.

**This unlock is visual readiness only.** Gateway 07 retains `inactive: true`,
has no gallery entry, is excluded from selectable gallery badges, and starts
no Journey. Energized appearance is restored when Theme 06 is recreated in
the same page session. No Journey implementation is included in this checkpoint.

## Actual validation record and limitations

These results predate this documentation-only freeze; nothing was rerun here.

- **Step 01:** 21 targeted gateway checks passed. They covered all eight actual
  vertex attachments, all 17 original GLB meshes, raised-arm selection, dormant
  07, badge rendering settings, RMB inheritance, exact Bass expansion, unchanged
  frame transforms, silence reset, disposal and re-entry. No runtime exceptions
  or console errors. The front-view screenshot was inspected.
- **Step 02 main smoke:** 53 checks passed using
  `node experiments/digital-vitruvian-smoke.mjs experiments/vitruvian-galleries-smoke-body.js`.
  Coverage included short-click/rejection rules, all seven destinations and
  their inventories, photo hit testing/lightbox release, wheel FOV, Escape/back,
  camera heading/position and model orientation restoration, unique counts,
  abandoned entry, session persistence, 7/7 readiness, no 07 Journey, cleanup,
  no duplicate UI, and post-return response/silence reset for all three audio bands.
  No runtime exceptions. The sole console error was the previously classified
  headless microphone denial: `Live input failed: NotAllowedError: Permission denied`.
- **Step 02 gallery preview:** 3 further checks passed for inherited drag look,
  25 displayed local placeholders and entry/look remaining uncounted. No runtime
  exceptions or console errors. Gallery and energized-front-view captures were
  inspected. **Step 02 total: 56 checks**; the earlier 21 are separate stage evidence.
- JavaScript syntax checks passed for the new interaction, gateway system and
  main gallery smoke body during implementation. No Step 02 production build or
  full audio/navigation regression suite was run; prior GREEN evidence remains
  historical evidence, not a claim of renewed exhaustive validation.

The browser harness uses synthetic pointer events and controlled camera state;
the camera-return assertion isolates existing idle sway. The photo inspection
check combines actual hit testing with a seeded inherited short-release state,
rather than a complete physical mouse sequence. The preview script/captures
were temporary local artifacts, not committed test assets. Headless results do
not establish live microphone behavior. The owner now accepts the visuals and
integration; prior acceptance-pending statements for these two steps are superseded.

Number badges and locally generated cards remain development visuals. Badges
are intentionally visible over the wireframe rather than anatomically occluded.
The existing gallery layout, look/zoom and return behavior is retained; no new
cinematic transition, real gallery collection or Journey has been introduced.

## Artistic backlog and freeze boundary

**Final visual refinement:** replace numbered markers with individual energy
fields. This is a recorded artistic backlog item, not authorization to change
the accepted markers, gallery selection or GREEN systems now.

Resume implementation only on a new owner request. Preserve this accepted
gateway/gallery checkpoint and every existing GREEN system. No further source
changes, tests, commits, pushes or deployments are part of this freeze.

---

# Earlier accepted foundation: THEME06-VITRUVIAN-AUDIO-v1 — GREEN

**Owner accepted and frozen: 2026-12-07 (Europe/Berlin). Development stopped.**

This is the accepted Theme 06 foundation in the current working tree.
This freeze updates documentation only: no source changes, additional tests,
refactoring, commits, pushes or deployments. All other themes and existing
GREEN systems are preserved. No new gallery or Journey was part of that earlier
audio-only freeze; the accepted gallery extension is documented above.

## Accepted foundation

- **3D model:** `digital_vitruvian_v01.glb`, copied into `public/models/` with
  the original in the separate `vitruvian-lab/output/` workspace preserved. All 17 authored
  meshes, anatomical structure, blue lattice, luminous vertices, circle and
  square are retained. The complete model is centered and uniformly fitted
  to 3.8 units high. Authored material colors and emissive strengths provide
  the baseline; shader effects restore that appearance when inactive.
- **Navigation:** keyboard **6**, internal theme key `molecular`. Physical
  RMB drag rotates the complete figure, circle and square together: horizontal
  drag controls yaw, vertical drag controls pitch, at 0.005 rad/pixel with
  damping 16/s, per-update delta capped at 0.05 s and a 1e-5-radian settling
  threshold. RMB suppresses camera orbit and takes priority when buttons are
  chorded. LMB flight and wheel zoom remain intact. Starfield and Reference
  Blob stay outside the model rotation pivot.
- **Reference Blob:** DEV-only Theme 05 `BlobAuraReferenceA12`, unchanged
  original response and `nebula` preset. GUI `Vitruvian Audio Reference` →
  `Reference Blob`, plus the existing **B** shortcut. Upper-left position
  `(-2.9, 2.3, -1)`, uniform scale `0.22`. It receives the existing AudioManager
  frame sample and clock; hiding it does not stop its internal update.
  Figure audio effects do not depend on its visibility or existence.
- **Controls:** `Vitruvian Audio Reactivity` contains `Enabled`, `Bass Strength`,
  `Mid Strength`, `High Strength`. Each strength ranges 0–5, step 0.05, source
  default 3; Enabled defaults true. Theme-owned session values use the existing
  root G Save/Load. These are source defaults, not a claim about saved owner
  preferences. **G** opens the root GUI.
- **Bass:** independent Almighty Blob pulse coefficients and kick decay:
  `pulse = 1 + .18*bass + .12*(bass/3) + .18*kickDecay`; a kick sets decay to
  1, then each update multiplies it by `.88`. Amount is
  `min((pulse - 1) * Bass Strength, 1.8)`. Uniform anatomical expansion is
  `1 + min(amount * .045, .055)` (maximum 5.5%). Blue emissive energy bands
  use `0.5 + 0.5*sin(y*9 - time*4)` and radiance gain
  `1 + amount*(2 + 3*band)`. Circle and square are unaffected by Bass.
- **Mid:** shader-based cyan, violet and warm gold packets travel outward from
  torso origin `(0, 1.15, 0.04)` towards the head and limbs, using existing
  lattice/vertex geometry. Mid amplitude is `mid * Mid Strength`; distance
  uses depth weighting `0.6`, phase `distance*18 - time*5`, three phase offsets
  spaced by approximately 2π/3 and packet exponent 10. Mid changes emissive
  light without anatomical deformation; Bass expansion and pulse remain active.
- **High:** accepted **High Sparkles v0.2**, independently flashing saturated
  cyan, violet and warm gold with occasional white across all 3,845 luminous
  octahedra in the five existing vertex meshes. Local center/seed attributes
  reuse original positions/indices, with no additional meshes, textures or
  render passes. Only tiny vertex glints enlarge; the anatomical body, lattice,
  circle and square do not expand from High.
- **Reset and gating:** zero strength or silence/missing/invalid input clears
  only that band's effect, preserving the other bands. Global Enabled OFF
  restores the complete original appearance. Figure effects operate only in
  Explore, outside Journey and transit; disallowed states restore baseline.
  No new audio source, FFT reader or shared AudioManager changes were added.

## Frozen High sparkle parameters — actual final source

The following values are read from `src/systems/VitruvianBassPulse.js` at
freeze, and supersede the earlier v0.1 parameters below. `H` is the sanitized
High sample (0–1) times sanitized High Strength (0–5); `seed` is the stored
deterministic per-octahedron seed.

| Parameter | Accepted v0.2 value |
| --- | --- |
| High amplitude | `H = high * highStrength` |
| Independent phase | `fract(time * (5.0 + seed * 7.0) + seed * 97.0)` |
| Flash frequency range | 5–12 Hz |
| Visibility density | `min(0.10 + H * 0.40, 0.95)` |
| Flash envelope | `min(H, 1.0) * pow(1.0 - smoothstep(0.0, density, phase), 0.7)` |
| Local glint size | `1.0 + flash * 2.6`; maximum 3.6× original tiny-glint diameter |
| Enlargement center | Original local center of each disconnected octahedron |
| Palette selector | `fract(seed * 31.7)` |
| White | selector `< 0.035`: RGB `(1.0, 1.0, 1.0)` |
| Electric cyan | selector `< 0.36`: RGB `(0.005, 0.65, 1.0)` |
| Violet | selector `< 0.68`: RGB `(0.42, 0.005, 1.0)` |
| Warm gold | remaining selectors: RGB `(1.0, 0.32, 0.005)` |
| Bounded target radiance | `sparkleColor * 1.4` |
| Local color replacement weight | `smoothstep(0.03, 0.45, flash)` |
| Shader program cache key | `vitruvian-bass-mid-high-v02-${isVertex}` |

The wider density window, longer fade and slower flash range extend individual
visibility; peak diameter is 20% larger than v0.1. Bounded local color
replacement preserves saturation over Bass/Mid rather than adding all RGB
channels towards white. Original vertex positions are used unchanged when H=0.

## Accepted validation record and freeze boundary

No tests or builds were run for this documentation-only freeze. Existing
evidence is retained: v0.2's 36 targeted High smoke checks passed, including
progressive 0–5 adjustment, saturation, correct glint centers, baseline reset
and exact Bass/Mid-only pixel restoration. At High input 0.4 and Strength 5,
eight fixed-time samples showed **3.83× simultaneous active vertex flashes**
(seed/phase evaluation at flash >0.45) and **4.38× colored/white glint pixels**
(actual GPU comparison with v0.1). These are representative measurements;
the finite vertex population limits density at saturated input. The denser
render was visually inspected, and the owner now accepts the full foundation.

Earlier recorded evidence includes 21 Bass checks, 22 Mid checks and 36
navigation/reference checks. The headless microphone-permission denial was a
previously classified automation limitation, not a new test or unresolved
owner-acceptance gate. Historical builds and smoke results below remain stage
records; they do not imply a new build, Git commit or deployment at this freeze.

**GREEN preservation rule:** resume development only on a new owner request;
preserve this accepted model, navigation, Reference Blob and Bass/Mid/High
foundation, all other themes and all existing GREEN systems.

## Historical implementation record

The stage notes below retain implementation and recovery history. Their older
acceptance-pending statements are superseded by this owner-accepted GREEN
checkpoint, and earlier High settings are superseded by the frozen table above.

## High Sparkles v0.2

Parameter-only tuning of the existing High shader: density coefficient
0.14 → 0.40 and cap 0.8 → 0.95; fade exponent 2.0 → 0.7; independent flash
frequency range 7–16 Hz → 5–12 Hz; maximum tiny-glint diameter 3× → 3.6×
(20% increase). Shader cache version advanced to v02. Palette, bounded
radiance, geometry, Bass/Mid math, GUI and navigation code are unchanged.

Targeted GPU smoke passed all 36 checks. At High input 0.4 and Strength 5,
eight fixed-time samples averaged 3.83× as many active vertex flashes
(seed/phase evaluation at flash > 0.45) and 4.38× colored/white glint pixels
(actual v0.2 vs v0.1 vertex shader renders). This is a representative test
sample, not a constant multiplier for every possible audio level; the finite
vertex population bounds density at saturated input. Strength 0–5 remains
progressive. White was about 4% of classified High-only pixels, with colors
remaining dominant when Bass/Mid were combined. Zero/OFF/silence and exact
Bass/Mid-only baseline restoration passed. Denser high-strength screenshot
visually inspected. No new geometry, render passes or audio processing.

Owner visual acceptance pending. No commit, push or deployment.

## High Digital Sparkles v0.1

Added `High Strength` (0–5, default 3) under `Vitruvian Audio Reactivity`.
All 3,845 luminous octahedra in the five existing vertex meshes receive
independent deterministic flash seeds and local centers. A small GPU
attribute reuses existing positions/indices, with no added meshes, textures
or render passes. High controls rapid 7–16 Hz flashes and their density.
Each glint briefly enlarges about its own original center (up to 3× its tiny
original size); the body, lattice, circle and square do not expand from High.

Cyan, violet and warm gold dominate; about 3.5% of the seeded palette selects
white. Bounded local color replacement avoids additive RGB washout over
Bass/Mid. High zero, silence or missing/invalid High immediately remove only
High. The global Enabled switch disables all three bands; travel also restores
baseline. Reference Blob and shared audio/navigation code are unchanged.

Validation: final production build and 34 targeted High GPU checks passed.
Tests cover coherent per-octahedron flashes, correct local centers, original
position/index preservation, increasing 0–5 response, rapid motion, all body
regions, saturated colors, occasional white, AudioManager routing and exact
Bass/Mid-only pixel restoration. Corrected high-strength screenshot inspected.
Bass (21 checks) and Mid (22 checks) regressions reproduced their previous GPU
gain measurements with High isolated. Test command:
`node experiments/digital-vitruvian-smoke.mjs experiments/vitruvian-high-smoke-body.js`.
All 36 navigation/reference checks passed; only the previously classified
headless microphone denial appeared. GLB SHA-256 remains unchanged.
Owner visual/listening acceptance pending. No commit, push or deployment.

Theme key `molecular`, keyboard **6**. GLB presentation using the existing
MolecularTheme flight adapter and settings. The complete model is centered at
the theme origin and uniformly scaled to 3.8 units high. Authored mesh geometry,
blue materials and emissive strengths are retained. No audio, galleries or
Journey behavior added. Shared rendering and control systems are unchanged.

## Audio Reference v0.1

DEV-only `Vitruvian Audio Reference` → `Reference Blob` reuses Theme 05's
unchanged `BlobAuraReferenceA12` (including its nebula preset and B shortcut).
Position `(-2.9, 2.3, -1)`, uniform scale `0.22`; screenshot confirms upper-left
clearance at the home pose. The adapter receives the existing `state.audio`
sample and clock directly. Its Explore/Journey/transit visibility gates and
hidden-update behavior are preserved. No Vitruvian audio effects were added.

Validation: production build passed; reference identifiers absent from built
JS. Expanded browser smoke passed all 27 checks, including original adapter
response equivalence with synthetic samples, visibility, model/material
preservation, navigation, cleanup and re-entry. GLB SHA-256 is unchanged.
Live microphone listening and owner visual acceptance remain manual; the
headless browser denies the existing first-pointer microphone request.

## RMB Object Rotation v0.1

Theme 06 wraps its existing flight instance's update method locally. Physical
RMB (the existing adapter's orbit flag) now changes the centered GLB pivot's
yaw/pitch targets at 0.005 rad/pixel. Exponential damping (16/s) smooths drag
and release; a negligible tail snaps to an exact stop. All 17 GLB meshes,
including circle and square, share that pivot. Reference Blob and starfield
are outside it. LMB flight and wheel zoom retain their existing paths. RMB
takes priority when both buttons are held. No shared input code was changed.

Validation: production build passed; expanded browser smoke passed all 36
checks, covering both axes, reverse drag, release settling, no added camera
motion, unchanged reference placement, blur cleanup, chorded-button priority,
LMB flight, wheel zoom, original reference audio behavior and theme re-entry.
The test isolates existing idle camera sway for the camera-motion assertion.
Owner visual acceptance pending. No commit, push or deployment.

## Bass Energy Pulse v0.1

`Vitruvian Audio Reactivity` → `Enabled`, `Bass Strength` (0–5, default 3).
`VitruvianBassPulse` uses an independent copy of the historical Blob calculation:
`pulse = 1 + .18*bass + .12*(bass/3) + .18*kickDecay`, with the original
`kickDecay *= .88`. Bass/3 is the bass-only contribution to AudioManager's
average energy; Mid, High and the combined energy input are ignored.
The pulse delta times strength drives uniform body expansion, capped at 5.5%,
and moving emissive blue bands on lattice/vertex materials. Authored base
colors and emissive strengths are retained. The five anatomical components
share one expansion pivot; the circle and square remain outside it. All stay
inside the existing RMB rotation pivot. Zero, OFF, silence, invalid/missing
bass or travel immediately reset expansion, shader amplitude and kick state.
Reference Blob visibility and existence have no effect on the body pulse.

Validation: production build passed. GPU bass smoke passed 21 checks, including
increasing response across 0–5, original pulse coefficients, moving bands,
bounded uniform expansion, frame preservation, no Mid/High response,
Reference Blob absence, AudioManager/buildState routing and pixel-exact
baseline restoration. High-strength screenshot inspected. Test command:
`node experiments/digital-vitruvian-smoke.mjs experiments/vitruvian-bass-smoke-body.js`.
The existing 36-check rotation/navigation/reference browser smoke also passed;
its only console error was the previously classified headless microphone denial.
GLB file SHA-256 remains unchanged. Live music and owner visual acceptance
remain manual. No commit, push or deployment.

## Mid Neural Energy v0.1

Added `Mid Strength` (0–5, default 3) to `Vitruvian Audio Reactivity`.
The existing lattice/vertex shader now carries narrow cyan, violet and warm
gold packets outward from a torso origin `(0, 1.15, 0.04)` in authored model
coordinates. Increasing torso distance with time sends the packets towards
the head and all limbs. Mid changes emissive light only, using existing
geometry. Circle/square materials and transforms remain untouched.

Mid amplitude is the original frame's sanitized Mid sample times Mid Strength.
Zero, silence or invalid/missing Mid removes the Mid shader contribution;
Bass coefficients, kick decay and expansion remain unchanged. The global
Enabled switch disables both bands. High and combined energy are ignored.
Setting either strength to zero immediately clears only that band's effect.
The existing Reference Blob, navigation and shared systems are unchanged.

Validation: production build and 22 Mid GPU checks passed. Rendered pixels
confirm increasing 0–5 gain, all three colors, motion and coverage of head,
arms and legs. Mid zero/silence restore pixel-exact Bass-only output, and
Mid-only silence/OFF restore original output. Bass regression passed all
21 checks with exactly the previous GPU gain measurements. The high-strength
Mid screenshot was visually inspected. Test command:
`node experiments/digital-vitruvian-smoke.mjs experiments/vitruvian-mid-smoke-body.js`.
All 36 navigation/reference checks also passed; only the previously classified
headless microphone denial appeared. GLB SHA-256 is unchanged.
Owner visual/listening acceptance pending. No commit, push or deployment.

Asset: `public/models/digital_vitruvian_v01.glb`, copied from
the separate `vitruvian-lab/output/digital_vitruvian_v01.glb` workspace asset.
Both SHA-256 values:
`4EDCEE55E0AB3089E4BCE20A6F808531C1F43A24B5EC13CE96ADB23C92ADBD01`.
The original is preserved.

## Recovery

`src/themes/MolecularTheme.js` is unchanged. To restore the previous Theme 06,
replace the DigitalVitruvianTheme import alias in `src/core/App.js` with:

```js
import { MolecularTheme } from "../themes/MolecularTheme.js";
```

Keep all other existing App.js changes; they predate this work.

## Validation

- `npm run build`: passed (existing large-bundle advisory).
- `node experiments/global-wheel-characterization.mjs`: 88 checks passed.
- Targeted browser harness: `node experiments/digital-vitruvian-smoke.mjs`
  (local Vite URL defaults to port 5176; override with SATELLITE_PREVIEW_URL).
  All 10 targeted checks passed: GLB, 17 meshes, circle/square, vertex emission,
  hidden placeholder, wheel, orbit, flight, disposal and re-entry. No runtime
  exceptions. The existing AudioManager's first-pointer live-input request is
  denied by the headless browser; this exact expected error is classified by
  the harness, and other console errors fail it. Screenshot visually inspected.
- Owner visual acceptance pending. No commit, push or deployment.
