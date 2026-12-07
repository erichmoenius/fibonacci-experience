# Environment seven-satellite GREEN checkpoint

This checkpoint consolidates the seven photographic gallery layouts and their
adaptive refinements, independent version-2 presets, physical layout sliders,
gallery-only optical wheel zoom and approved HOME values.

| Gallery | Layout | Picture Size | Gap | Radius offset |
| --- | --- | ---: | ---: | ---: |
| Cities | Spherical mosaic | 102 | 12 | 0 |
| Countries | Six-sided cube | 93 | -4 | 0 |
| Water | Immersive sphere | 150 | -50 | 5 |
| Animals | Adaptive 2.5-turn spiral | 150 | -22 | 1.8 |
| Events | Adaptive five-section timeline | 150 | -22 | 1.1 |
| Ethnicity | Adaptive Fibonacci constellation | 150 | 9 | -3.3 |
| Plants | Adaptive botanical phyllotaxis | 150 | 2 | -3.3 |

All galleries retain 75 panel objects. HOME is used without an explicit user
preset and by Reset. An existing saved preset retains first-entry restoration
and explicit Load. Re-entry retains the current session. Reset never deletes a
saved preset. Version-1 absolute radii migrate in memory only when unambiguous;
invalid/unsupported records are retained. Optical zoom is temporary and restores
the exact entry FOV when leaving or handing over camera ownership.

## Current acceptance checks

Run from the repository root with the dependencies in package-lock.json:

```
npm ci
node experiments/earth-m12-characterization.mjs
node experiments/earth-m10b-characterization.mjs
npm run build
git diff --check
```

The consolidated check exercises all seven approved HOMEs, Save/Load/Reset and
isolation, refresh reconstruction, basic frame safety/adaptive geometry,
constellation topology, chronology, 21 entry/return cycles, optical restoration
and resource disposal. It uses real gallery modules with inert textures and
controlled DOM/camera doubles; it makes no media requests or license/CORS claims.
The existing tracked E41 and M02 characterization updates remain available but
are not part of this focused acceptance run. Superseded uncommitted milestone
experiments remain outside this checkpoint, preserved in the owner's worktree.

## Runtime dependencies and scope

The established media.thefridolin.com hosting remains an external runtime
prerequisite. Existing collection manifests and loader logic are retained.
Five required local previews and their existing provenance manifest are included
under public/gallery-previews. Originals and archives are not copied or changed.
No media licenses, attribution, archive checks or CORS verification are repeated.

The committed app/theme entry points are sufficient for gallery activation.
CameraDirector, FreeFlight, SphericalTravellerFlight and satellite orbits are
unchanged. Unrelated sky, solar, planetary, documentation and reference work is
excluded. No production deployment accompanies this Git checkpoint.

## THEME04-SATELLITES-v1.1 — GREEN

Accepted by the owner on 2026-12-05 (Europe/Berlin). The owner confirmed that
all five visual acceptance checks passed. This section records the accepted
Theme 04 satellite and wheel-zoom update; the earlier gallery checkpoint above
remains the historical baseline.

### Accepted behavior

- Seven lightweight procedural spacecraft replace the colored sphere
  placeholders. Metallic shading, blue solar panels, antennas and subtle
  emissive details are retained, with the original seven destination colors
  restored as narrow body-band accents. No visible number labels are present.
- Each spacecraft retains its destination ID and has individual orbital radius,
  inclination, phase, speed and slow axial rotation. Orbital animation remains
  frame-rate independent, and Earth depth occlusion is preserved.
- Smooth mouse-wheel dolly operates through the existing CameraDirector flight
  adapter. Earth clearance, existing flight bounds and camera ownership are
  respected. Normal distance limits are 2.6–24 scene units, with accommodation
  for farther HOME framing on narrow viewports. Mouse flight and camera handoffs
  cancel pending dolly; gallery wheel input retains its existing optical zoom.
- Page scrolling is blocked over the active 3D viewport without intercepting
  GUI wheel input. Satellite clicks, all seven environmental destinations,
  gallery entry/return and existing flight navigation remain available.
- Earth, atmosphere, textures, lighting, night sky and other themes are
  preserved. CameraDirector, FreeFlight and SphericalTravellerFlight were not
  modified for this update; the Earth-specific adapter supplies the new dolly
  intent and clearance guard.

### Verification already completed before owner acceptance

Targeted zoom checks passed (24 assertions), as did spacecraft checks (5,195
assertions), the seven-gallery characterization (565 assertions, including
21 entry/return cycles), and gallery optical-zoom checks (165 assertions).
The production build passed with the existing bundle-size warning.

Short desktop browser verification confirmed smooth wheel dolly, viewport scroll
containment, GUI isolation, spacecraft click entry, gallery optical zoom and
return with FOV restoration, and physical LMB/RMB flight behavior. No console
errors or runtime exceptions were observed. Frame times were approximately
16.7 ms at 60 Hz, comparable to the prior scene; the accepted accent update
retained 31 scene draw calls and 1,584 spacecraft triangles.

### Known limitations

- Performance verification was short-duration and refresh-rate limited. It is
  not a sustained GPU benchmark or evidence of long-session thermal performance.
- Internal mouse-button names and some comments are reversed relative to the
  physical bindings: physical RMB drives Earth orbiting, while physical LMB
  drives translation (upward displacement forwards, downward backwards, and
  horizontal displacement strafes). A short LMB click selects a satellite;
  holds over 350 ms or drags cancel selection. Both buttons suspend movement.
  This naming mismatch is documented and preserved; FreeFlight was not changed.

This checkpoint declaration is documentation only. Accepted source code is
preserved. No additional tests, refactoring, deployment, commit or push were
performed for the declaration. Work stops at this accepted GREEN checkpoint.

## GLOBAL-WHEEL-ZOOM-v1 — GREEN

Owner acceptance confirmed on 2026-12-05 (Europe/Berlin).

### Accepted navigation scope

- Wheel zoom and LMB navigation are accepted across Themes 01–06: Space,
  Galaxy, Planetary, Earth, Human and Molecular.
- Complete two-button navigation is accepted across Themes 01–04.
- RMB navigation in Themes 05 and 06 is deliberately deferred until their
  development requires it. This is an intentional scope decision, not an
  outstanding requirement for this GREEN checkpoint.
- Theme 07 (Movies) remains unchanged.

The global wheel extension uses CameraDirector and the existing flight adapters.
Scroll forward approaches; scroll backward retreats, with elapsed-time
smoothing. Pending wheel movement yields to mouse flight, cinematic journeys,
camera handoffs and other incompatible ownership states. Galaxy Special Star
wheel interaction, gallery optical zoom and GUI controls retain priority.
FreeFlight and the accepted Theme 04 wheel implementation remain unchanged.

### Verification completed before this declaration

The 88 targeted global-wheel checks passed, including approach/retreat,
smoothing at 30/60/144 fps, flight boundaries, solid-body crossing protection,
adapter pose persistence and ownership cancellation. Existing Theme 04 wheel,
gallery optical-zoom and Space/Galaxy flight checks passed. The production
build and whitespace checks passed; the existing bundle-size warning remains.
The owner subsequently confirmed acceptance for the navigation scope above.

### Preserved limitations and checkpoints

- Wheel collision guards cover designated solid bodies; decorative rings and
  particles are excluded. This extension does not add general collision
  protection to existing mouse flight.
- Planetary wheel travel uses a 160-unit envelope around its navigation base
  and respects the adapter's vertical limit. Other supported themes retain
  their existing flight boundaries; Theme 04 retains its accepted distance and
  clearance behavior.
- All previously recorded technical limitations remain in force, including
  short-duration, refresh-rate-limited performance verification and reversed
  internal mouse-button naming. No sustained GPU or thermal benchmark is
  implied by this declaration.
- All previous GREEN checkpoints remain preserved, including
  THEME04-SATELLITES-v1.1 and the earlier seven-gallery checkpoint. Their
  historical scope and verification records above remain unchanged.

This declaration updates checkpoint documentation only. No source modifications,
additional tests, refactoring, deployment, commit or push were performed.
Work stops at GLOBAL-WHEEL-ZOOM-v1 — GREEN.

## THEME04-NIGHTSKY-AUDIO-v1 — GREEN

Owner visual acceptance confirmed on 2026-12-06 (Europe/Berlin).
The current Theme 04 main Night Sky audio reactivity and coloured sparkles are
accepted and frozen for v1.

### Accepted scope

- Preserve the current Bass brightness contrast, Mid star intensity/size
  response and High rapid twinkling unchanged.
- Preserve the stable electric blue, cyan, violet, warm gold and white star
  palette, including saturated sparkle colours at maximum colour strength.
- Star Colour Strength (0–1) remains available under Earth Audio Reactivity;
  0 retains the original appearance. Existing GUI Save/Load remains supported.
- Preserve manual baselines, independent strength controls, immediate Enabled
  OFF behavior, silence recovery and independence from the DEV Reference Blob.
- Preserve the intentional camera-relative main Night Sky, AudioManager,
  navigation, other themes and all previous GREEN checkpoints.

This acceptance covers the main Night Sky. The separate satellite gallery
night sky is outside this checkpoint's audio-reactivity scope.

### Deferred fine-tuning

- Explore creative Milky Way animation beyond brightness modulation.
- Add audio reactivity to the separate satellite gallery night sky.
- Investigate consistency between the main and gallery night skies. The owner
  observes that the Almighty Blob is absent in the gallery. Record this as an
  owner observation for investigation; its cause and intended behavior have
  not been established by this checkpoint declaration.

This freeze is documentation only. No source changes, additional tests, commit,
push or deployment were performed for this declaration. Deferred work is not
implemented or required for v1 acceptance.
Work stops at THEME04-NIGHTSKY-AUDIO-v1 — GREEN, pending further owner direction.

## THEME05-SEVEN-SYNAPSES-v0.1 — GREEN

Owner visual acceptance confirmed on 2026-12-06 (Europe/Berlin).
The current Theme 05 HUMAN / Cradle implementation is accepted as a functional
v0.1 checkpoint. Preserve this working state while artistic refinement is deferred.

### Accepted Cradle and audio scope

- Procedural fetus, animated transparent membrane and four rotating DNA double
  helices form the current Cradle visual foundation.
- Bass drives the membrane heartbeat using the proven Almighty Blob pulse,
  independently of the visible diagnostic Blob.
- Mid drives luminous cyan, electric blue and violet energy waves along all
  four DNA double helices.
- High drives rapid cyan, violet and warm-gold molecular sparkles around the
  membrane and DNA, with subtle particle movement and visible colour.
- Cradle Audio Reactivity provides Enabled and independent Bass, Mid and High
  Strength controls (0–5). Zero strength, OFF and silence restore the respective
  original appearance/animation. Existing GUI Save/Load remains supported.
- The DEV-only Almighty Blob remains an independent audio reference, with a
  Reference Blob visibility toggle. The existing AudioManager is preserved.
- **Manual owner calibration:** the molecular sparkle exponent was adjusted
  from **8 to 2**. Record **2** as the accepted v0.1 setting. This documentation
  declaration does not apply or alter that source adjustment.

### Seven synapses and galleries

Seven distinguishable, colourful, numbered 3D synapses are attached to existing
DNA beads and follow the helix animation. Each has an independent gallery and
layout settings, with 25 locally generated, inspectable placeholder images.

| Synapse | Category | Placeholder images |
| --- | --- | ---: |
| 01 | Paintings | 25 |
| 02 | Artist/Old | 25 |
| 03 | Other Art | 25 |
| 04 | Books/Movies | 25 |
| 05 | Personality | 25 |
| 06 | Event | 25 |
| 07 | Artist/New | 25 |
| **Total** | **7 independent galleries** | **175** |

- Short LMB clicks select synapses; flight drags and holds do not enter galleries.
- Galleries reuse the working Theme 04 interaction architecture: drag-to-look,
  optical wheel zoom, image selection and enlarged image inspection.
- Close an inspected image to resume the gallery. Back to Cradle restores the
  entry camera pose/FOV and normal mouse flight and wheel navigation. Existing
  Escape handling is retained for image/gallery exit.
- Image cards are generated locally; no external image downloads were added.
- The accepted Theme 04 Torus Knot → Theme 05 Cradle Journey remains available,
  using the existing Engine Journey sequence and restoring navigation on arrival.
- Theme 04, CameraDirector, FreeFlight, existing Journey sequences and all
  preceding GREEN checkpoints remain preserved.

### Verification completed before this declaration

The prior targeted smoke test passed for all seven independently selectable
moving attachments, seven rooms with 175 unique local image identities, image
inspection, gallery optical zoom, independent layout settings, exact pose/FOV
return, restored mouse flight/main-scene wheel movement, cleanup and re-entry.
Accepted Cradle audio effects remained active. No console errors or runtime
exceptions were reported in the successful run. Owner visual acceptance is the
basis for this GREEN declaration; no additional tests were run for it.

### Deferred artistic refinement

- Fetus artistic refinement.
- Membrane artistic refinement.
- Synapse artistic refinement.

These refinements are outside functional v0.1 acceptance. The gallery images
remain placeholders rather than curated artwork or photographic collections.

This checkpoint declaration is documentation only. No source changes, additional
tests, commit, push or deployment were performed.
Work stops at THEME05-SEVEN-SYNAPSES-v0.1 — GREEN, pending further owner direction.
