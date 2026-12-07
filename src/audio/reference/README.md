# Almighty Blob Audio Reference — portable foundation v1, Step 01

**Owner acceptance update — 2026-12-08: conditionally GREEN.** Gallery visibility
is missing in the owner's visual review; gallery audio reactivity remains
unverified. Earlier implementation descriptions and automated gallery checks
below are historical evidence, not confirmation that these limitations are
resolved. Live B/M/H meters, synthetic tests and the standalone reusable Audio
Laboratory remain open in the [Phase II roadmap](../../../docs/REFINEMENT_ROADMAP.md).
All six worlds and all Journeys are separately owner visually tested GREEN.

This directory is the project-independent instrument. It requires the host's
`three` dependency (this integration uses Three.js 0.183.1). It neither captures
audio nor reads FFT data. It requires no application/world geometry, galleries,
CameraDirector, Journey, DOM, keyboard, GUI or renderer. A host supplies samples,
time and a Three.js scene/renderer; a future adapter can supply another project's
normalized audio without modifying this instrument. No external adapter,
repository or standalone application is implemented in this step.

`HistoricalPlasmaBlob.js` is a byte-identical frozen copy of the proven A12
visual/response implementation. SHA-256 at extraction:
`E98CB7B53E03AC49C19E040A7E36AA42361D814AC6A262B915C59BA90E0CBA1A`.
The original artistic `src/systems/plasma/PlasmaBlob.js` and original historical
file are unchanged. This local snapshot makes the portable directory independent
of Fibonacci's theme/dev paths; it is not an artistic variant to tune separately.

## Host interface

```js
import { AlmightyBlobReference } from "./AlmightyBlobReference.js";

const reference = new AlmightyBlobReference();
scene.add(reference.group);
reference.update({ bass, mid, high, energy, kick, beat }, timeInSeconds);
reference.setVisible(true); // visibility only; does not pause response updates
// Host renders its scene and owns its input, viewport and visibility policy.
// When finished:
reference.dispose();
```

| Input | Contract |
| --- | --- |
| `bass`, `mid`, `high` | Finite normalized numbers in [0, 1]; missing/non-finite values become 0, out-of-range values are clamped. |
| `energy` | Optional normalized combined energy, using the same sanitization. Missing energy is 0, matching the proven response; the core does not invent an average or alter a host's signal processing. |
| `kick`, `beat` | Optional boolean events, true only for the current host update. Default false. No beat detection is performed. |
| `timeInSeconds` | Finite host clock in seconds. Missing/non-finite time retains the last valid time (initially 0). |

Incoming objects are read only, never mutated or retained by the portable core.
`reference.sample` exposes the most recent sanitized values for read-only
diagnostics; `reference.time` exposes the last valid clock. `reference.blob`
retains the proven renderer instance for compatibility/readouts. Hosts should
not mutate its private fields or use this API to change the artistic preset.

The `nebula` preset, original shader/geometry, original kick decay `*= .88` and
aura pulse `1 + .18*bass + .12*energy + .18*kickDecay` are preserved. As in the
proven A12 adapter, the body scale is overridden after that update with
`cfg.scale * (1 + sin(time * .25) * .18)`; the aura keeps its independent pulse.
Mid/High/beat keep exactly the historical implementation's behavior. This is a
visual reference, not a new calibrated meter or guarantee of isolated band
visualization. No smoothing, gain controls, signal synthesis or analyser is added.

Call `update` exactly once per host frame/sample, including while visually hidden.
The historical response contains per-update decay/rotation, so changing update
cadence changes its timing; this step deliberately does not convert it to a new
delta-time envelope. `dispose()` releases owned visual resources, detaches the
group, is idempotent and makes further updates no-ops.

## Fibonacci adapter boundary

`src/dev/FibonacciAudioReference.js` owns the single global DEV instrument,
separate pointer-transparent viewport, GUI folder and **B** shortcut. The App
passes its existing `audioState` object and clock once per frame after Journey
updates and before theme updates. AudioManager and its processing are unchanged.
Visibility is available in all six worlds and gallery/lightbox environments;
active Journey, transit or cinematic TRAVEL hides the viewport without changing
the user's visibility preference. The core continues receiving samples while
hidden. The viewport restores when those holds finish if its preference is ON.

Use **G → DEV / Almighty Blob → Visible (B)** or **B**. Editing fields, repeated
keydown and Ctrl/Meta/Alt shortcuts are ignored. One registry prevents duplicate
mounts. Existing theme-local `Reference Blob` controls mirror the same global
visibility preference; their old A12 adapters borrow empty placement groups and
the global readout, never another rendered Blob or keyboard handler. Earth can
still read the same frame's aura pulse for its accepted Blob-driven Milky Way
diagnostic. Its Explore gating remains theme-owned.

The instrument renders independently of world geometry, camera rotation/zoom,
gallery visibility and main-scene bloom. Its canvas and container have
`pointer-events: none`; it acquires no pointer/wheel controls. A second small
WebGL context is used only in DEV, with a 232-square render target and capped
pixel ratio 1.5. It is not created in a production build, and the DEV module is
tree-shaken from production output. The original visitor-facing artistic Blob
in Space remains unchanged and is distinct from this diagnostic instrument.

The global folder is excluded from root per-theme G preset serialization. Legacy
theme controls remain compatible with their established preset behavior. No
synthetic signal controls or external project integration are provided.

Step 01 remains pending owner visual acceptance; existing GREEN checkpoints
remain protected. Targeted results are recorded in the implementation response.

## Step 01 implementation validation

Recorded on 2026-12-07; owner visual acceptance remains pending.

- `node experiments/almighty-blob-reference-characterization.mjs`: **17 checks
  passed**. Includes byte-identical AudioManager/artistic Blob/source snapshot,
  construction without DOM/app services, original response equivalence, input
  boundaries, hidden updates and resource disposal.
- `node experiments/digital-vitruvian-smoke.mjs experiments/almighty-blob-global-smoke-body.js`:
  **64 checks passed**, zero runtime exceptions and zero console errors. Includes
  pixel-exact GPU comparison with the original historical source for three
  samples, one AudioManager read/core update per app frame, all six worlds,
  gallery views in Earth/Human/Vitruvian, Human/Vitruvian lightboxes, B and GUI
  controls, real pointer hit-through, same-frame Earth aura readout, actual
  Theme 05 → 06 Journey hiding/restoration, interruption preference, marker/visit
  preservation, duplicate prevention, disposal and remount. The final viewport
  screenshot was inspected after moving it clear of the existing Stats panel.
- `npm run build`: **passed**, retaining the existing large-bundle advisory.
  All four checked DEV reference identifiers/labels were absent from generated
  production JavaScript. No deployment was performed.

These are targeted tests, not a new complete full-circle regression/soak run or
hardware-performance benchmark. Only one actual Journey route was exercised
for global visibility; all routes share the same app-level Journey/transit hold.
Earth gallery entry was checked after its existing asset-ready promise; its
remote-photo lightbox was not part of this test. Browser tests used controlled
samples for diagnostic comparison, not new product signal controls or live
microphone validation. Production exclusion was checked in build output, not
with a separate production-browser session. The second DEV WebGL context has
not been benchmarked under sustained VRAM pressure.

No external integrations, additional repositories, other-project changes,
synthetic signal controls, commits, pushes or deployments were introduced.
Stop here for owner visual acceptance of the global DEV instrument.
