# Shared gallery frameless photo correction

11 November 2026. Focused rendering checks PASS. Browser visual acceptance remains pending.

## Exact root cause

GalleryRoom creates each monitor with:
- children[0]: an opaque BoxGeometry frame/backing, initially 2.2 × 1.4 × 0.12, MeshBasicMaterial color 0x101722; gallery layouts subsequently size it to the panel envelope.
- children[1]: a colored placeholder surface.
- Additional numbered glyph meshes.
- On successful loading, a final PlaneGeometry mesh carrying the photograph texture.

The successful-load path already hides children[1] and the number glyphs. It previously left children[0] visible in galleries other than Plants. This is the navy rectangle seen in Animals, Events and Ethnicity and potentially the other galleries.

The aspect-fitting code is correct: SatelliteGalleryPhotos fits each image plane within its panel envelope while preserving the original aspect ratio. A portrait or other mismatched ratio makes the plane narrower/shorter than the backing. The protrusion is therefore separate backing geometry, not distorted texture coordinates or image corruption. Both objects share the same monitor transform, explaining why the rectangles remain attached during camera motion.

The previous Plants-only visibility condition addressed the same root cause but did not reach the shared rendering path for other galleries.

## Smallest correction

In GalleryRoom's successful photo-load path:

    monitor.children[0].visible = false;

This replaces the Plants-only condition. It applies to every ready photograph, regardless of gallery or source. No new rendering system, material, geometry, crop or aspect mapping is introduced.

The backing is retained as the same mesh with the same dimensions and transforms, so collision/tuning calculations continue to use it. It is hidden only after a photograph is ready. Loading, failure and placeholder-only panels retain their visible numbered fallback.

EarthGalleryInteraction.hitPhoto explicitly raycasts against the last child (the ready image plane), not the backing. GalleryLightbox uses that photo's geometry/material/texture. Neither requires the backing to be rendered.

SatelliteGalleryPhotos.js was inspected and left unchanged. Its letterboxing remains intact.

## Exact files changed in this task

- src/systems/GalleryRoom.js — shared unconditional ready-photo backing visibility.
- experiments/gallery-frameless-characterization.mjs — new focused cross-gallery regression.
- experiments/plants-local-preview-characterization.mjs — update the prior Animals backing expectation to the shared frameless policy.
- docs/gallery-frameless-fix.md — this report.
- docs/plants-local-preview.md — update the Plants report to reference the shared follow-up.

No camera, FreeFlight, navigation, lightbox, layout, HOME, assignment, catalog, manifest or ingestion code is changed.

## Focused validation

Command, with the existing PLANTS_PREVIEW_ROOT:

    node experiments/gallery-frameless-characterization.mjs

**1,278 focused checks passed.**

Coverage:
- Cities, Countries, Water, Animals, Events, Ethnicity and Plants: 75 panels each.
- The enabled Plants preview: all 17 unique photographs on 75 panels.
- Unchanged panel/frame geometry, dimensions, orientations, identities and assignments before/after loading.
- The identified navy backing remains present but invisible for ready photos.
- Placeholder colored surfaces also remain hidden for ready photos.
- Natural photo aspect ratios across every tested panel.
- Actual EarthGalleryInteraction.hitPhoto raycasts select every tested photograph.
- Actual GalleryLightbox construction, aspect fitting, texture reuse and dismissal.
- Camera pose remains unchanged by lightbox construction/disposal.
- Loading, failure and placeholder-only fallback visibility.
- Plants HOME remains 150 / +2 / -3.3.

Texture loading is mocked. Vite SSR loads the enabled local preview without serving a page or making media requests. No server connection, remote media fetch, upload, historical full-suite loop or production build was needed for this visibility-only change.

The previous Plants test was updated for consistency but was not redundantly rerun; the new focused test covers the affected renderer across all destinations.

## Preservation and remaining visual check

All existing/new photographs and their source files are unchanged. The Plants 12+5 pool and existing distribution remain unchanged. All frozen ingestion checkpoints and the LF-pinned fixture remain intact. Owner work outside the five listed task files is preserved.

Reload the page to recreate cached gallery rooms. Check Animals (4), Events (5), Ethnicity (6), Plants (7), and the other galleries for clean photo edges from front and oblique views. Confirm enlargement and return visually. Loading/error placeholders are intentionally still visible when applicable.

No visual browser result is claimed. No commit, push, deployment or remote operation occurred.
