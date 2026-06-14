# Jordan Character Promo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create Jordan as a real gflow Character and render technical and cinematic vertical promo cuts from his real reference and generated assets.

**Architecture:** A pure TypeScript config module owns approved copy, timing, modes, and semantic asset paths. One Remotion component renders either cut through a validated `mode` prop and shared visual primitives. Real outputs are generated once, copied under `public/promo/jordan-001/`, and described by a provenance JSON file.

**Tech Stack:** gflow-cli 0.19.0, TypeScript 5.9, React 19, Remotion 4, Zod, Vitest, pnpm.

---

### Task 1: Add the tested promo contract

**Files:**
- Create: `src/remotion/promo/jordanCharacterConfig.ts`
- Create: `tests/unit/jordan-character-promo.test.ts`

- [ ] **Step 1: Write the failing contract tests**

Test that the two modes are `technical` and `cinematic`, the dimensions are
1080x1920 at 30 fps, durations are 35 and 25 seconds, all visible copy uses
`Character`, banned terminology is absent, and all four semantic asset paths
live below `promo/jordan-001/`.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `pnpm exec vitest run tests/unit/jordan-character-promo.test.ts`

Expected: FAIL because `jordanCharacterConfig.ts` does not exist.

- [ ] **Step 3: Implement the minimal config module**

Export `JORDAN_PROMO_FPS`, dimensions, per-mode frame durations,
`JORDAN_PROMO_MODES`, `JORDAN_PROMO_COPY`, and `JORDAN_ASSETS`. Use ASCII-only
visible copy and the approved repository URL.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `pnpm exec vitest run tests/unit/jordan-character-promo.test.ts`

Expected: PASS.

### Task 2: Create Jordan and source images

**Files:**
- Create: `public/promo/jordan-001/face.jpg`
- Create: `public/promo/jordan-001/body-triptych.jpg`
- Create: `public/promo/jordan-001/paddock.jpg`
- Create: `public/promo/jordan-001/cockpit.jpg`
- Create: `public/promo/jordan-001/metadata.json`

- [ ] **Step 1: Create Jordan in the promo Flow project**

Run `gflow character create` against project
`7fa97443-17d9-43eb-b450-c511900f7bbf` with profile `denon82`, name `Jordan`,
voice `Orus`, the approved personality, a photorealistic neutral face prompt,
and an unbranded graphite-and-gold racing-suit body description.

Expected: JSON status `ok`, two workflow IDs, two media IDs, and two saved image
paths.

- [ ] **Step 2: Generate the paddock still using Jordan**

Run one `gflow image t2i` prompt at 9:16 in the same project with Jordan passed
through `--reference-entity` and `--reference-entity-name Jordan`.

Expected: JSON status `ok` and one local image path.

- [ ] **Step 3: Generate the cockpit still using Jordan**

Run a second referenced `gflow image t2i` prompt at 9:16 with no real team,
sponsor, series, or car branding.

Expected: JSON status `ok` and one local image path.

- [ ] **Step 4: Copy assets and write provenance**

Copy the four generated files to the semantic public paths. Add metadata with
the entity ID, project ID, Character name, voice, workflow/media IDs, source
commands without private profile paths, and generation date.

- [ ] **Step 5: Inspect all four images**

Verify Jordan's identity is stable, the body sheet contains front/side/back
views, the graphite-and-gold suit is unbranded, and the two scenes contain no
recognizable team or sponsor marks.

### Task 3: Implement and register both compositions

**Files:**
- Create: `src/remotion/promo/JordanCharacterPromo.tsx`
- Modify: `src/remotion/Root.tsx`

- [ ] **Step 1: Extend the tests with the component schema contract**

Assert the Zod schema accepts both approved modes and rejects unsupported
values. Run the focused test and verify it fails before the component exists.

- [ ] **Step 2: Implement shared visual primitives**

Add terminal typing, image reveal, split comparison, label, and final-card
components using the existing near-black monospace language plus a restrained
gold accent.

- [ ] **Step 3: Implement the technical timeline**

Render the hook, real creation command, face, body triptych, successful result,
real reference command, paddock/cockpit comparison, and technical closer within
1050 frames.

- [ ] **Step 4: Implement the cinematic timeline**

Render the Jordan reveal, face/body identity build, paddock and cockpit scenes,
short CLI proof card, and cinematic closer within 750 frames.

- [ ] **Step 5: Register both composition IDs**

Register `JordanCharacter-Technical` and `JordanCharacter-Cinematic` in
`src/remotion/Root.tsx` with the mode-specific durations and shared schema.

- [ ] **Step 6: Run focused tests and type checking**

Run:

```powershell
pnpm exec vitest run tests/unit/jordan-character-promo.test.ts
pnpm exec tsc --noEmit
```

Expected: both commands exit 0.

### Task 4: Render and review

**Files:**
- Create: `out/jordan-character-technical.mp4`
- Create: `out/jordan-character-cinematic.mp4`
- Create: `out/review/jordan-technical-*.png`
- Create: `out/review/jordan-cinematic-*.png`

- [ ] **Step 1: Select both compositions**

Use the Remotion CLI to list/select the two IDs and verify their dimensions,
fps, and durations.

- [ ] **Step 2: Render representative stills**

Render frames covering each major beat in both compositions. Inspect every
frame for cropping, readability, terminology, branding, and identity drift.

- [ ] **Step 3: Render both MP4 cuts**

Render both compositions as H.264 MP4 files under `out/`.

- [ ] **Step 4: Run full verification**

Run:

```powershell
pnpm test
pnpm lint
pnpm exec tsc --noEmit
pnpm build
git diff --check
```

Expected: every command exits 0.

- [ ] **Step 5: Report review paths**

Provide clickable paths to both MP4 files and summarize the source generation
cost actually incurred.
