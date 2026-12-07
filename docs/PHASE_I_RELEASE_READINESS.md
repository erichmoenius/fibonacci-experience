# Phase I — main-branch checkpoint readiness

Initial review date: 2026-12-08 (Europe/Berlin). Documentation and read-only Git inspection
only. **Prepared for owner review; not yet cleared for main-branch publication.**

**Local release candidate update:** The final section records successful local
release-candidate validation and the scoped commit boundary. Nothing is published.

**Final preflight update:** See the dated section below for the exact 48-file
proposal, successful production builds and verified automatic deployment risk.
The initial inspection record below is retained as historical evidence.

## Acceptance and checkpoint

- All six worlds and all Journeys: owner visually tested **GREEN**, reconfirmed
  for this release preparation.
- Almighty Blob: **conditionally GREEN**. Missing gallery visibility and
  unverified gallery audio reactivity remain open refinements. Historical
  automated coverage does not supersede this owner acceptance boundary.
- [FIBONACCI-FULL-CIRCLE-v1](fibonacci-full-circle-v1.md) exists in the working
  tree, dated 2026-12-07; it is untracked and must be explicitly included in a
  future checkpoint. Its detailed validation limits remain applicable.
- [Refinement Roadmap v0.1](REFINEMENT_ROADMAP.md) preserves all 48 supplied
  entries. The owner's description says 46; no entries were removed to fit it.

## Git snapshot before this documentation pass

| Item | Observed value |
| --- | --- |
| Current branch | `development/gallery-frameless-plants-preview` |
| HEAD | `8a87c57ed9f8a0881f6859cc7fffcd6a58480431` |
| HEAD subject | `feat(m14d8d): freeze offline runner and watchdog` |
| origin fetch/push | `https://github.com/erichmoenius/fibonacci-experience.git` |
| Local main | `4dd1fa2588b16b0f8271d7f0cb2af7f60fb465a8` |
| Cached origin/main | `b565f05` |
| Local main vs. HEAD | 0 main-only / 5 HEAD-only commits; main is the merge base |
| Cached origin/main vs. HEAD | 0 origin/main-only / 6 HEAD-only commits |
| Current branch upstream | No branch remote/merge configuration found |
| Pending state | 16 modified tracked files; 102 untracked files; no staged changes |
| Conflict state | No unmerged index entries or active merge/rebase/cherry-pick state |

No fetch or remote query was performed. Cached remote refs do not certify
current GitHub state. The accepted full-circle implementation is in the dirty
working tree, not represented by HEAD alone. The five commits above local main
are Plants launcher, publisher, WinSCP adapter, Samsung SEF validation and offline
runner work; publishing this branch ancestry includes that tooling history.

## Pending change review and future selection

Do not use blanket staging. No files were staged, deleted, moved or ignored in
this pass. Preserve the existing working tree while deciding the release set.

| Group | Finding / future disposition |
| --- | --- |
| 14 modified application files | App orchestration, Earth gallery picking/layout integration, Earth sky, satellites, Sun/solar response, planetary audio, wheel navigation, Blob adapter and theme integration. Existing owner-tested work; left untouched. Must be reviewed together with their untracked dependencies. |
| Untracked runtime files | Earth sky/config/flight, Cradle and sparkles, Human galleries/synapses, Vitruvian theme/galleries/gateways/audio, Journey gateways, wheel intent and global Blob reference modules. Required imports must accompany any selected implementation; a tracked-files-only commit would omit runtime dependencies. |
| Vitruvian asset | `public/models/digital_vitruvian_v01.glb`, 5,951,044 bytes, is untracked and explicitly loaded by the new Theme 06. Include with that theme after provenance/rights review. It is the only pending file above 1 MiB found in this inventory. |
| Release/checkpoint documentation | README, environment checkpoint, Full Circle, Theme 06 and gallery reports contain foundation evidence. Preserve relevant records with the future checkpoint. README retains historical concept tables superseded by Full Circle. |
| Local preview integration | `vite.config.js` imports `tools/plantsPreviewPlugin.mjs`; runtime preview integration also uses `src/systems/PlantsLocalPreview.js`. Do not exclude one side of these dependencies. Plugin enables local data only for `serve` with `PLANTS_LOCAL_PREVIEW=1`; production behavior is not freshly validated. |
| Separate Plants/WinSCP work | `tools/plants_ingestion/prepare_gallery_preview.py`, `sdk_rehearsal.py`, `sdk_rehearsal.ps1`, `test_sdk_rehearsal.py` and `docs/m14d8*.md` are ingestion/offline SDK work, not evidence that the six-world release is validated. Hold from blanket staging and decide scope separately. SDK rehearsal remains conditional in its own report. Existing branch ancestry already includes related tooling commits. |
| Experiments and measurements | Untracked `experiments/` browser/characterization/smoke scripts, HTML harnesses and `plants-m10c-before.json` are development evidence or local artifacts. Exclude from the default release selection; deliberately retain only reproducible evidence chosen by the owner. Reports may reference these local harnesses. |
| External reference | `references/NightSky3D (1).js` is a reference copy; hold outside the default release selection pending necessity/provenance review. |

## Sensitive-data review

Heuristic text scanning of pending UTF-8 files up to 3 MB found no private-key
headers, common GitHub/AWS/OpenAI token shapes, quoted credential assignments or
credential-bearing HTTP URLs. No credential-like filenames appeared among
tracked and non-ignored untracked candidates. This is a limited scan, not a
secret-history audit; binary GLB metadata and ignored local files were not
certified. No sensitive matched values were printed.

`docs/plants-local-preview.md` contains an owner-specific absolute temporary
preview path: exclude it from public staging until that path is generalized or
the document is deliberately omitted. `docs/theme-06-digital-vitruvian-v01.md`
contains local model-workspace paths and `src/systems/CradlePrototype.js` contains
a local reference-path comment; assess their disclosure before publication.
`.gitignore` does not provide blanket protection for `.env`, private keys or
generated experiment artifacts. No ignore/source changes were made.

## Conflicts, validation and deployment boundaries

- No current index conflicts or active merge operation were found. Local main
  is an ancestor of HEAD; that is not a prediction about a future merge against
  refreshed remote state or about the selected working-tree changes.
- `git diff --check` passes for tracked pending changes. Git emits LF/CRLF
  conversion advisories; these are not merge conflicts.
- No application tests, browser sessions, builds or benchmarks were run in this
  preparation. Owner visual GREEN is the current acceptance evidence. The Blob
  reference README records a prior successful production build and targeted
  tests; these do not constitute fresh validation of a finalized release set.
- Before publication, establish the exact file set and its source/asset
  completeness, then obtain approval for production build/preview validation,
  DEV exclusion, model/media loading and deployment configuration checks. Full
  Circle still records no uninterrupted automated full-circle regression or
  repeated-cycle soak for its final Journey additions. Broader performance,
  browser/input/device and live audio work remains on the Phase II checklist.
- No `.github` workflow directory, `vercel.json` or local `.vercel` project
  directory was found. This does **not** establish that automatic deployment is
  disabled: a hosted Git integration can deploy without those files. Vercel
  project linkage, production branch, preview triggers, build settings and
  domain assignment were not queried. Treat a future push/merge as potentially
  deployment-triggering until checked; `[skip ci]` is not a verified safeguard.
- Media availability, CORS, provenance and usage rights are not newly audited.
  In particular, placeholders and the local Plants preview must not be presented
  as completed production media delivery.

## Approval boundary

The documentation is ready for owner review. Publication remains pending an
explicit release file selection, current remote/deployment verification and a
decision on the remaining production validation. Blob limitations are accepted
as open refinements, not automatically a blocker to a repository checkpoint.

This pass adds the roadmap and readiness review, adds README links, and records
conditional acceptance in Full Circle and the Blob reference README. All
application source, assets, Git refs and the index remain unchanged. No commits,
merges, tags, pushes or deployments were performed. Stop for owner approval.


## Final release preflight — 2026-12-08

**Status: proposed repository checkpoint prepared; publication is not approved.**
This section supersedes the initial review's unverified remote/deployment and
not-yet-run build statements. No accepted application source or dependencies
were changed. The two absolute model-workspace paths in the selected Theme 06
report were generalized; source comments were preserved.

### Proposed commit and merge strategy

Proposed single commit: `feat: checkpoint FIBONACCI-FULL-CIRCLE-v1 foundation`.
The exact pending-file allowlist is below: 48 paths (16 existing tracked
modifications and 32 additions). All other existing files from verified remote
main remain the base; no deletions are proposed. This is a manifest, not staging.

Use a new `release/full-circle-v1` branch in an isolated worktree rooted at
verified `origin/main`, then copy only this allowlist from the accepted working
tree. Keep the current development branch and its dirty state intact. The six
commits between remote main and development HEAD add 22 ingestion/tooling files
and no application-source changes. Do not merge the entire development branch
for this scoped release. A separate origin/main-based candidate containing only
the listed changes has already built successfully.

After owner approval and fresh remote verification, create/review the scoped
checkpoint; main can fast-forward to it if unchanged and repository rules allow,
or use a reviewed PR with a squash merge. Branch-protection requirements were
not inspected. Neither branch creation, worktree creation, commit nor merge was
performed. A branch push may create a preview; a main push/merge initiates the
production workflow described below. Publication needs explicit deployment-aware
approval, even if the command is described as only a Git push.

### Exact proposed changed/additional files

```text
README.md
docs/PHASE_I_RELEASE_READINESS.md
docs/REFINEMENT_ROADMAP.md
docs/environment-seven-satellites-checkpoint.md
docs/fibonacci-full-circle-v1.md
docs/gallery-frameless-fix.md
docs/theme-06-digital-vitruvian-v01.md
public/models/digital_vitruvian_v01.glb
src/audio/reference/AlmightyBlobReference.js
src/audio/reference/HistoricalPlasmaBlob.js
src/audio/reference/README.md
src/config/EarthNightSkyConfig.js
src/config/humanGalleries.js
src/config/vitruvianGalleries.js
src/core/App.js
src/dev/AudioReferenceRegistry.js
src/dev/FibonacciAudioReference.js
src/interactions/EarthGalleryInteraction.js
src/interactions/HumanGalleryInteraction.js
src/interactions/VitruvianGalleryInteraction.js
src/systems/CelestialStarfield.js
src/systems/CradlePrototype.js
src/systems/CradleSparkles.js
src/systems/CradleVitruvianGateway.js
src/systems/EarthCradleGateway.js
src/systems/EarthNightSky.js
src/systems/EarthSatellites.js
src/systems/EarthTravellerFlight.js
src/systems/GalleryRoom.js
src/systems/HumanGalleryRoom.js
src/systems/HumanSynapses.js
src/systems/PlanetaryDeepSpace.js
src/systems/PlantsLocalPreview.js
src/systems/SatelliteGalleryPhotos.js
src/systems/SolarActivity.js
src/systems/SunSurface.js
src/systems/VitruvianBassPulse.js
src/systems/VitruvianGateways.js
src/systems/VitruvianOriginGateway.js
src/systems/cinematic/CameraDirector.js
src/systems/cinematic/WheelZoomIntent.js
src/systems/dev/BlobAuraReferenceA12.js
src/themes/DigitalVitruvianTheme.js
src/themes/EnvironmentTheme.js
src/themes/HumanTheme.js
src/themes/PlanetaryTheme.js
tools/plantsPreviewPlugin.mjs
vite.config.js
```

### Exact excluded untracked files

All 72 files below stay in the local working tree and outside this proposed
commit. Browser/characterization harnesses are development evidence, not required
runtime dependencies. Exclusion does not erase their historical reports or imply
that every script is disposable. The Plants preview report includes a private
absolute temporary path and must not enter this public selection as written.
The external reference copy also needs provenance review if ever published.

```text
docs/m14d8-five-image-pilot-readiness.md
docs/m14d8a-jpeg-forensic-report.md
docs/m14d8c-live-safety-gates.md
docs/m14d8e-sdk-rehearsal-validation.md
docs/plants-local-preview.md
experiments/almighty-blob-global-smoke-body.js
experiments/almighty-blob-reference-characterization.mjs
experiments/animals-m114a-metrics.mjs
experiments/cradle-vitruvian-journey-smoke-body.js
experiments/digital-vitruvian-smoke-body.js
experiments/digital-vitruvian-smoke.mjs
experiments/earth-audio-debug-characterization.mjs
experiments/earth-blob-driven-milky-way-browser.mjs
experiments/earth-e51-characterization.mjs
experiments/earth-e51a-characterization.mjs
experiments/earth-m03-characterization.mjs
experiments/earth-m031-characterization.mjs
experiments/earth-m04-characterization.mjs
experiments/earth-m05-characterization.mjs
experiments/earth-m06-characterization.mjs
experiments/earth-m07-characterization.mjs
experiments/earth-m08-characterization.mjs
experiments/earth-m09-browser.html
experiments/earth-m09-characterization.mjs
experiments/earth-m101-browser.html
experiments/earth-m101-characterization.mjs
experiments/earth-m10a-browser.html
experiments/earth-m10a-characterization.mjs
experiments/earth-m10c-browser.html
experiments/earth-m10c-characterization.mjs
experiments/earth-m111-browser.html
experiments/earth-m111-characterization.mjs
experiments/earth-m112-browser.html
experiments/earth-m112-characterization.mjs
experiments/earth-m113-characterization.mjs
experiments/earth-m114-characterization.mjs
experiments/earth-m114a-characterization.mjs
experiments/earth-m115-characterization.mjs
experiments/earth-m115a-characterization.mjs
experiments/earth-m116-characterization.mjs
experiments/earth-m116a-characterization.mjs
experiments/earth-m117-characterization.mjs
experiments/earth-milky-way-equivalence-browser-body.js
experiments/earth-milky-way-production-characterization.mjs
experiments/earth-milky-way-render-browser.mjs
experiments/earth-night-sky-audio-browser.mjs
experiments/earth-night-sky-audio-characterization.mjs
experiments/earth-night-sky-audio-v11-browser.mjs
experiments/earth-night-sky-final-browser-body.js
experiments/earth-night-sky-final-browser.mjs
experiments/earth-reference-blob-browser.mjs
experiments/earth-wheel-characterization.mjs
experiments/gallery-frameless-characterization.mjs
experiments/global-wheel-characterization.mjs
experiments/planetary-dust-a16-characterization.mjs
experiments/plants-local-preview-characterization.mjs
experiments/plants-m10c-before.json
experiments/plants-m10c-metrics.mjs
experiments/satellite-beautification-browser.mjs
experiments/satellite-beautification-characterization.mjs
experiments/solar-s4-characterization.mjs
experiments/vitruvian-bass-smoke-body.js
experiments/vitruvian-galleries-smoke-body.js
experiments/vitruvian-gateways-smoke-body.js
experiments/vitruvian-high-smoke-body.js
experiments/vitruvian-mid-smoke-body.js
experiments/vitruvian-origin-return-smoke-body.js
references/NightSky3D (1).js
tools/plants_ingestion/prepare_gallery_preview.py
tools/plants_ingestion/sdk_rehearsal.ps1
tools/plants_ingestion/sdk_rehearsal.py
tools/plants_ingestion/test_sdk_rehearsal.py
```

The 22 files added by the six development-branch commits are also outside this
origin/main-based proposal: `docs/m14d-verification-checkpoint.md`,
`docs/m14d8b-samsung-sef-validation.md`,
`docs/m14d8d-offline-runner-validation.md` and the additions under
`tools/plants_ingestion/` shown by `git diff --name-status origin/main HEAD`.
They remain preserved on the development branch.

### Dependency and asset verification

- Vite resolved and built the full production import graph: 156 modules. A build
  of tracked working-tree files plus the allowlist succeeded without the 72
  excluded untracked files. A second isolated build from origin/main plus the
  same allowlist also succeeded without the 22 inherited tooling additions.
  Both generated the identical `assets/index-bveEgGcD.js` bundle as the original
  full working-tree build. No dependency installations were performed.
- The selected `vite.config.js` needs `tools/plantsPreviewPlugin.mjs`; both are
  included. The selected gallery code needs `PlantsLocalPreview.js`; it is
  included. Production uses the static Plants collection, not the five private
  local-preview additions. All referenced new runtime/DEV Blob modules are
  included even where production tree-shakes them away.
- Theme 06 explicitly loads `models/digital_vitruvian_v01.glb`; the selected
  5,951,044-byte file contains 17 meshes, no external buffer/image URIs, and was
  copied byte-identically into build output. Existing tracked public assets are
  inherited from origin/main. The local model, Earth day texture and test audio
  were served successfully by production preview with HTTP 200 and their expected
  content types. The model's existing checkpoint hash is retained in Theme 06.
- A broad text import scan also matched strings in historical experiment bodies
  and an unused legacy BlackHole module. These are not unresolved imports in the
  built production graph. The isolated production build is the dependency gate.
- A literal asset scan found the old `/assets/mov/test.mp4` export in `src/main.js`
  and commented video examples. `getRandomMovie`/`movieFiles` have no consumers
  elsewhere in source; the existing reserve Movies theme uses the three tracked
  `/mov/` videos. No missing six-world production asset was established by that
  scan. External gallery photos, arbitrary remote availability/CORS and usage
  rights have not been comprehensively audited.

### Validation results

| Check | Result / scope |
| --- | --- |
| Live remote main query | `git ls-remote origin refs/heads/main` returned `b565f053ce1b416cd2b211cba05663729b03cb88`; it matches the local remote-tracking ref. No fetch/ref mutation. |
| Branch relationship | Current branch/HEAD remain `development/gallery-frameless-plants-preview` / `8a87c57ed9f8a0881f6859cc7fffcd6a58480431`; remote main is an ancestor, 0 remote-only / 6 development-only commits. Local main is 5 commits behind development. |
| Production build | `npm run build` PASS, Vite 7.3.1, Node 24.13.0 / npm 11.6.2. First sandbox attempt failed with esbuild spawn EPERM; approved retry passed. |
| Selected-file isolated build | PASS, 156 modules; excluded untracked files absent. |
| Origin/main-based isolated build | PASS, 156 modules; unrelated inherited tooling absent. |
| Bundle identity | All three builds produce `index-bveEgGcD.js`; SHA-256 `59efdaa95c3b66a2c93bbf4886a135ee53d743f15cc5ae7ec72a710d5f3b2b94`. |
| Bundle advisory | Existing chunk-size warning: JavaScript 1,323.38 kB / gzip 347.31 kB; no code splitting or artistic changes made. |
| DEV Almighty Blob exclusion | PASS: generated JS contains none of `almightyBlobLab`, `ALMIGHTY BLOB`, `DEV / Almighty Blob`, `DEV · B toggles visibility`, `FibonacciAudioReference`. This is a targeted exclusion check, not removal of all developer UI. |
| Portable Blob | `node experiments/almighty-blob-reference-characterization.mjs`: 17/17 PASS, including unchanged AudioManager/artistic Blob hashes. |
| Wheel navigation | `node experiments/global-wheel-characterization.mjs`: 88/88 PASS; checks at 30/60/144 simulated fps. Existing diagnostic traces remain. |
| Earth audio historical characterization | `node experiments/earth-milky-way-production-characterization.mjs`: FAIL at line 22, expecting linear `4 * pulse`. Current `EarthNightSky.js:308` intentionally uses `pulse * pulse * limit` (with an artistic-calibration comment). The first 100 original-pulse equivalence checks passed before the old strength assertion failed. This fixture is inconsistent with current calibration; no test or source was rewritten to force a pass. Reconcile/retire the stale expectation or explicitly accept this known test limitation before claiming a fully passing automated release suite. |
| Production HTTP preview | HTML, GLB, Earth day texture and audio: HTTP 200, correct MIME types; preview bound to loopback only. |
| Production interactive browser smoke | Not completed: native browser accessibility capture failed when attempting to open the local preview. HTTP/build checks do not certify GPU rendering, console cleanliness or all six Journeys in production. Owner's existing visual GREEN remains the acceptance evidence. |
| Whitespace / conflict state | `git diff --check` PASS; no unmerged index entries or pending-text conflict markers. LF/CRLF advisories remain informational. |

Only the DEV diagnostic Blob is confirmed absent from the production bundle.
Existing GUI/Stats/DevHUD and numeric development theme switching are not all
DEV-gated (`App.setupThemeSwitching` retains Digit1–Digit7 and KeyD handling).
The roadmap's broader “Production build without DEV tools” remains open; this
preflight does not certify it complete or alter the accepted interface.

### Verified automatic deployment behavior

The Vercel connector required reauthentication. Read-only inspection succeeded
through the owner's existing signed-in Edge session; no settings were changed.

- Team: `erichmoenius-projects`; project: `fibonacci-experience`;
  project ID: `prj_lC6y4RRTtyiATUZtrFAFkl3uoDU1`.
- [Connected Git settings](https://vercel.com/erichmoenius-projects/fibonacci-experience/settings/git)
  show `erichmoenius/fibonacci-experience` connected. No deploy hooks are listed.
- [Production environment settings](https://vercel.com/erichmoenius-projects/fibonacci-experience/settings/environments/production)
  explicitly state: “Every commit pushed to the main branch will create a
  Production Deployment.” Auto-assign Custom Production Domains is **Enabled**;
  `prototype.thefridolin.com` is assigned to Production. A successful main
  deployment is therefore configured to replace the live prototype automatically.
- [Build and Deployment settings](https://vercel.com/erichmoenius-projects/fibonacci-experience/settings/build-and-deployment)
  show Vite, repository root, default build command (`npm run build` or
  `vite build`), `dist`, Node 24.x, Ignored Build Step **Automatic**, and
  **No checks configured** for Deployment Checks. No manual publication gate
  was established. `[skip ci]` has not been validated as a deployment safeguard.
- [Current production deployment](https://vercel.com/erichmoenius-projects/fibonacci-experience/9BjYYorPr8md8saxsAi5cDcTjyGH)
  is Ready / Production / Current, from main at `b565f05`. GitHub's combined
  commit status also reports Vercel success. The accepted full-circle working
  state has not been published.

### Sensitive information and remaining approval conditions

No credential patterns were detected by the limited pending-text scan in the
initial review. The excluded local preview report contains the private temp
path. Two absolute workspace paths were generalized in the selected Theme 06
report. The source-only `C:/dev/cradle.html` comment is a non-secret provenance
reference, not a runtime dependency; it is retained because source editing is
outside this preflight's scope. Binary GLB URIs are self-contained; this is not
an exhaustive secret-history or metadata/privacy audit.

Remaining conditions before publication:

1. Owner approval of the 48-file allowlist and the scoped release-branch strategy.
2. Owner decision on automatic production deployment: approving a main push/merge
   also permits the configured Vercel production build/domain update, unless the
   owner separately authorizes a deployment-control change first. No such change
   has been made here.
3. Reconcile or explicitly accept the stale Earth audio test expectation and the
   missing fresh production browser/GPU smoke. All-tests-passing is not claimed.
4. Keep broader DEV-interface cleanup and Blob gallery visibility/live reactivity
   open as documented Phase II items; decide whether any is a publication gate.

Build products, candidate directories, selection JSON and baseline hashes are
local ignored artifacts under `dist/` and `logs/`, not proposed commit contents.
No staging, commits, merges, tags, pushes, deployments, dependency installations,
application refactoring or artistic changes were performed. Stop for owner approval.


## Scoped local release candidate — 2026-12-08

**Validation passed for the authorized local checkpoint. Publication remains
unapproved.** This section supersedes the earlier missing-browser-smoke and
pending-local-commit statements. The owner authorized this separate release
worktree and a local commit conditional on successful targeted validation.

### Isolation and exact contents

Branch: `release/fibonacci-full-circle-v1`, based directly on live-verified
`origin/main` at `b565f053ce1b416cd2b211cba05663729b03cb88`. The worktree is
separate from the original development checkout. Exactly the 48 paths in the
allowlist above were independently copied and byte-verified before testing.
No excluded untracked files or unrelated development-branch tooling commits
were applied. All application source, configuration and assets remain identical
to the owner-approved candidate; only this readiness report gains this record.

The local commit subject is:
`feat: checkpoint FIBONACCI-FULL-CIRCLE-v1 foundation`.
Its parent is the verified origin/main SHA above. The commit containing this
section is the scoped local checkpoint; its exact SHA is reported separately
because a commit cannot include its own SHA in its content. There are no
additional test artifacts in the 48-file commit.

### Legacy Earth audio discrepancy — investigated and reconciled

The excluded historical characterization file was preserved, including all its
original assertions. It targets an earlier calibration at two observable points:

1. It expects a linear `4 * pulse` production target. Accepted source explicitly
   squares the normalized pulse to deepen rhythmic troughs while retaining the
   same ceiling: `4 * pulse * pulse`. The separate Blob diagnostic still has a
   linear target. Production and diagnostic behavior must not be conflated.
2. It expects High strength to increase `uTwinkleStrength`. Current source keeps
   that manual baseline unchanged and applies High to `uAudioDebugHigh`; the
   fragment shader uses that uniform for rapid scintillation and color response.

A local-only reconciliation harness runs against this worktree's unchanged
source. It retains the legacy checks and the exact `1e-12` tolerance, updates
those two expected outputs to the accepted contract, and adds 12 assertions that
High audio does not overwrite the manual twinkle baseline. Result: **147 checks
PASS**, including the original 100 frame-by-frame historical Blob-pulse equivalence
checks, all six strength positions, manual gain-zero baseline, disabled behavior,
no extra decay on rendering, independent kick release, silence settling,
Mid/High level and strength variation, unavailable input, full-range maximum,
diagnostic override/restoration and 0/High diagnostic endpoints. No assertion was
removed, skipped or given a looser tolerance; application behavior was untouched.

For exact reproduction from the preserved historical harness, the local copy's
imports point to release-worktree source. The expected-expression changes are:

```text
4*pulse-baseline.milkyWayBrightness
  → 4*pulse*pulse-baseline.milkyWayBrightness
channel==='mid'?'uStarIntensity':'uTwinkleStrength'
  → channel==='mid'?'uStarIntensity':'uAudioDebugHigh'
```

Each Mid/High strength iteration additionally asserts strict equality between
`uTwinkleStrength` and `baseline.twinkleStrength`. The local harness is stored as
`logs/rc-earth-audio-contract.mjs` in the original workspace, outside this commit.
The original legacy command still has an outdated expectation; it is not claimed
to pass unchanged. No general automated regression-suite certification is implied.

### Targeted production browser smoke

**59 checks PASS** using an isolated headless Chrome 158.0.8127.108 profile at
1440 × 1000 against the actual production build, served on loopback only.
The fetched JavaScript was verified byte-identical to the built file. No source
response was intercepted or rewritten. A debugger breakpoint in the existing
numeric theme-switch handler exposed a reference to the real App for read-only
observations, after which the debugger was disabled. Input used browser pointer,
wheel and keyboard events; no camera/flight/renderer methods were replaced.

Verified in Space, Galaxy, Planetary, Earth, Human and Vitruvian:

- Existing numeric navigation activates the intended world and restores Explore.
- Camera position, rotation and FOV remain finite; no model-load error occurs.
- Actual wheel input changes the camera; Escape returns to Explore in that world.
- Rendering continues with draw calls and advancing renderer frames.
- DEV diagnostic Blob instance/viewport is absent.

In Earth Cities, Human Paintings and Vitruvian Microcosmos, the test finds a
visible, raycast-selectable destination, enters through an actual short pointer
click, verifies inspection ownership and 75/25/25 panels respectively, verifies
optical wheel zoom, and uses Escape to restore Explore. It then returns to Space
through the existing numeric navigation. Screenshots of all six worlds were
visually inspected.

No uncaught runtime exceptions or unexpected console errors occurred. The sole
console error is the existing expected headless microphone permission denial;
this test does not certify live audio. Required local asset requests succeeded.
The automatically requested favicon returned 404; no required local resource
failed. Two remote City photo requests were cancelled (`net::ERR_ABORTED`,
`canceled: true`) during gallery exit, not classified as successful media loads.
The test verifies gallery navigation, not completeness of remote photo delivery.

Test harness and evidence remain outside the commit in the original workspace:
`logs/rc-production-smoke.mjs`, `logs/rc-browser-evidence/result.json` and the six
world screenshots. The browser profile is isolated; the owner's browser state
and gallery/session progress were not used.

### Build, assets and preservation checks

- Release-worktree `npm run build`: PASS, Vite 7.3.1, 156 modules; same existing
  large-chunk advisory. No dependency installations or source adjustments.
- Production bundle SHA-256:
  `59efdaa95c3b66a2c93bbf4886a135ee53d743f15cc5ae7ec72a710d5f3b2b94`,
  identical to the approved preflight bundle.
- All **22 public files** were verified present byte-for-byte in `dist`, including
  the self-contained Vitruvian model, Earth textures, audio and inherited videos.
- All five previously listed DEV Blob identifiers/labels are absent from output.
  The real production browser also has no diagnostic Blob instance/viewport.
- The original checkout's branch, HEAD, status, index hash and all 370 initial
  non-ignored file hashes are checked for preservation before local commit.
- The release index is checked against the exact 48-file allowlist before commit.
  No whitespace errors, unresolved index conflicts or unrelated additions.

### Remaining limitations and publication boundary

The targeted production smoke uses direct existing numeric theme switching, not
an uninterrupted traversal through all six cinematic Journeys. It does not
re-certify every gallery, lightbox, LMB/RMB flight variation, return-gateway unlock,
repeated-cycle soak, other browsers/viewports or sustained GPU/VRAM performance.
Those prior GREEN records and the owner's visual acceptance retain their scope.

Almighty Blob remains conditionally GREEN: gallery visibility and live gallery
audio reactivity remain open. Broader GUI/Stats/DevHUD and numeric theme controls
remain in production; only the DEV diagnostic Blob exclusion is certified.
Placeholder content, remote media delivery and rights remain the documented
Phase II work. The original historical Earth test requires the documented
contract correction if later adopted as an active release test.

No push, main merge, tag, deployment or Vercel configuration change is authorized
or performed. The prior verified Vercel settings still mean that a future main
push/merge would initiate automatic production deployment and domain assignment;
this local commit does not trigger it. Stop for owner approval after reporting
the local commit SHA and exact file contents.
