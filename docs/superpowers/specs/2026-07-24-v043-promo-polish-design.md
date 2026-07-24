# gflow v0.43.0 Promo Polish Design

**Date:** 2026-07-24

**Status:** Approved visual direction; implementation pending

**Approved proof treatment:** Option A — persistent evidence split

## Goal

Produce a polished 9:16 release-promotion video for gflow-cli v0.43.0 using authentic evidence from a real installed CLI, its headed Playwright-driven Google Flow session, and the generated artifact. The terminal and browser must remain visibly connected during the proof segment, while browser chrome, warnings, broken crops, and misleading synthetic evidence are excluded.

The work will be validated first as an isolated 10–14 second proof composition. The full 45-second promo is assembled only after that segment passes visual review.

## Non-goals

- Do not modify the sibling `gflow-cli` repository or weaken its paid-run/profile guards.
- Do not publish to any social platform as part of this work.
- Do not spend another generation credit until the zero-credit capture rehearsal and proof framing both pass.
- Do not recover missing pixels by inventing or reconstructing Flow UI.
- Do not treat old filesystem footage as evidence of the new v0.43.0 run.

## Evidence and diagnosed defects

### 1. Hook typing cadence

`V043LaunchPromo.tsx` derives the visible `gflow` substring from an ease-out entrance curve and floors the result. The nonlinear curve advances `gflo` quickly and delays the final `w`, creating a visible hesitation.

**Design correction:** typing gets its own linear or explicit frame-per-character timeline. Entrance easing remains limited to layout opacity/position/scale and cannot influence character cadence.

### 2. Website/docs white-bottom scroll

The landing and documentation screenshots share a fixed `-210px` vertical pan even though their scaled content heights differ. The docs image has almost no scrollable overflow at its rendered width, so the generic pan exposes blank white space below the image.

**Design correction:** compute or declare a per-asset maximum pan distance and clamp movement to `max(0, scaledContentHeight - viewportHeight)`. The landing page may retain a short pan; the docs image should be static or move only by its verified small overflow.

### 3. Flow UI missing from the live proof

The current raw OBS master already lacks important Flow pixels. The loss happened before Remotion:

- the live split recorder cropped `430px` from both left and right of the Chrome source;
- it then used `OBS_BOUNDS_SCALE_OUTER` to fill a portrait browser panel;
- gflow uses a fixed wide `1920×1080` Playwright viewport, increasing the mismatch;
- the recorded result therefore contains only a center slice, with important prompt/menu/result areas outside the source.

Remotion cannot recover these discarded pixels.

**Design correction:** the browser source is captured at full width with no left/right crop and is fitted with `OBS_BOUNDS_SCALE_INNER`. Only verified browser chrome/warning pixels at the top may be removed. Any editorial crop happens after a lossless full-window master exists.

### 4. OBS black-source preflight gap

On 2026-07-24 the existing zero-credit `record-idle.mts` harness completed its process/OBS lifecycle and wrote a valid 1920×1080 H.264 file, but every frame was black. The script currently verifies file existence and stable size, not visible pixels.

A separate zero-credit Playwright page recording succeeded and showed the complete authenticated Flow viewport. This proves the page rendered and isolates the failure to OBS window-source binding/capture rather than Flow authentication.

**Design correction:** a paid run must be gated by a source screenshot/non-black validation after OBS binds the exact live window. A stable file alone is insufficient evidence that OBS captured the browser.

## Approved visual treatment: Option A

Option A keeps terminal and browser visible together throughout the proof. There is no alternating dominance and no tracked zoom.

### Portrait geometry

The reference 1080×1920 layout uses three persistent bands:

| Band | Target share | Purpose |
|---|---:|---|
| Terminal | 34% | Version, command, structured Playwright/gflow logs, HTTP response, exit state |
| Flow browser | 57% | Complete Flow action viewport fitted without destructive horizontal crop |
| Provenance | 9% | `LIVE E2E · OBS WINDOW CAPTURE · gflow 0.43.0`; never overlays Flow controls |

The exact pixel boundaries may be adjusted by a few pixels for even encoding dimensions and borders, but the browser must use contain/scale-inner semantics. Empty vertical space around a 16:9 browser source is intentional and may receive restrained branding; it must not be filled by cropping away application content.

### Proof beats

The isolated segment targets 10–14 seconds and contains four reviewable states:

1. **Establish:** `gflow --version`, v0.43.0, and the real generation command are legible.
2. **Manipulation:** Flow prompt/menu operations are visible while matching terminal automation logs advance.
3. **Progress:** the genuine Flow progress/result area and terminal status remain in frame.
4. **Resolve:** generated result, HTTP 200/success evidence, saved path, and exit 0 are readable together.

The terminal may scroll naturally, but neither source changes size or dominance during the segment.

## Capture architecture

### Zero-credit rehearsal

Before a paid generation:

1. Open the authenticated `promo-*` Chrome profile on Flow without submitting a prompt.
2. Create fresh per-run OBS scene and source names; do not trust retained source state.
3. Bind the exact live `chrome.exe` window whose title contains `Flow`.
4. Capture the full window at 1920×1080 using WGC and `OBS_BOUNDS_SCALE_INNER`.
5. Take an OBS source/scene screenshot after binding.
6. Reject the rehearsal if the screenshot is black, nearly uniform, missing Flow landmarks, or has dimensions inconsistent with the expected canvas.
7. Confirm the saved rehearsal video is non-black at multiple timestamps.
8. Close Chrome and OBS recording normally and verify the profile lock and recording state are released.

The successful Playwright-only rehearsal is a diagnostic/reference asset. It is not a substitute for the final same-run OBS browser proof.

### Paid live capture gate

Only after the rehearsal and Option A benchmark pass may the operator approve one fresh generation run.

The live runner must not release its `start.signal`/command gate until all of the following are true:

- OBS is connected and not already recording;
- terminal source is bound and readable;
- browser source is bound to the expected Flow Chrome window;
- the post-bind screenshot is non-black and shows the full expected application width;
- no left/right privacy crop is active;
- the scene uses scale-inner/contain geometry;
- recording status is active.

The run retains its terminal transcript, capture manifest, source screenshots, master video, generated artifact hashes, gflow version, and exit code.

## Isolated benchmark workflow

Create a dedicated proof-only Remotion composition rather than rendering the complete promo after every framing change.

Suggested identifier: `V043LiveProofBench`.

The benchmark accepts explicit terminal/browser source paths and timing metadata. It renders:

- a short 1080×1920 MP4;
- stills for establish, manipulation, progress, and resolve states;
- an optional contact sheet for rapid review.

Review order:

1. Validate a zero-credit layout rehearsal.
2. Approve the action-safe bounds and text legibility.
3. Record one fresh real run.
4. Replace rehearsal sources with same-run sources.
5. Re-render only the proof benchmark.
6. Integrate the approved benchmark into the full promo.

## Full-promo integration

After the proof benchmark is approved:

- replace the current broken live-proof sequence with the benchmark composition;
- apply the linear hook typewriter fix;
- apply bounded per-asset website/docs pans;
- keep all other approved release, artifact, and CTA scenes unchanged unless integration reveals a transition defect;
- render the full social 9:16 deliverable only once focused stills and the isolated proof MP4 pass.

## Testing and verification

### Automated checks

- Unit-test the character-count timeline so each `gflow` character appears at an intentional cadence and the final `w` has no extra pause.
- Unit-test screenshot pan bounds for both landing and docs assets.
- Unit-test portrait capture geometry: no horizontal crop and scale-inner bounds.
- Unit-test OBS post-bind validation with representative black, near-uniform, and valid screenshots.
- Unit-test that the paid command gate cannot release when browser validation fails.
- Keep lint, strict TypeScript, and focused test suites green before broader render tests.

### Visual checks

- Four proof checkpoint stills show all required UI/log evidence.
- Browser address bar and automation warning are absent.
- No Flow prompt/menu/result control is clipped by a panel or provenance label.
- The browser is never stretched; its aspect ratio is preserved.
- The terminal remains readable at normal 9:16 social playback size.
- The docs scene never reveals white space below its screenshot.
- Hook typing is fluid at full frame rate.

### Media checks

- `ffprobe` confirms 1080×1920, 30 fps, expected duration, H.264 video, and a valid fast-start MP4.
- Sampled frames from the live master and final render are non-black.
- The generated artifact hash/path matches the capture manifest and terminal output.

## Runbook and skill hardening

The completed workflow must update agent-agnostic project documentation so another agent can reproduce it without rediscovery:

- capture preflight and recovery steps;
- terminal OBS source setup and readability rules;
- browser OBS binding, source screenshot validation, and crop/fit rules;
- isolated benchmark/render/review workflow;
- paid-credit gate and cleanup procedure;
- known failure modes: stale OBS source, black WGC recording, fixed wide Flow viewport, destructive scale-outer crops, profile locks, and orphan recording state.

Core knowledge remains under project `skills/<name>/SKILL.md` with only thin vendor wrappers. Capture-specific lessons should be added to the existing OBS terminal/browser skills, while the end-to-end social promotion flow is captured in the gflow-driven release-promo production skill.

## Acceptance criteria

The work is complete when:

1. Option A is implemented as a stable proof-only composition.
2. A zero-credit OBS rehearsal passes a real non-black screenshot/video check.
3. The operator explicitly approves one fresh paid v0.43.0 live run.
4. The same-run terminal, Flow manipulation, progress/result, and generated artifact are all visible and traceable.
5. The hook typing and website/docs scroll defects are fixed.
6. The isolated proof segment passes review before full-video assembly.
7. The final 9:16 video passes visual, media, lint, type, and focused test checks.
8. The runbook and agent-agnostic capture/promotion skills include all new failure modes and recovery steps.
