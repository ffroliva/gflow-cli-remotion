# gflow v0.43.0 Promo Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce an approved Option A 9:16 gflow-cli v0.43.0 promo with a non-black, full-width live Flow capture, fluid hook typing, bounded website/docs movement, repeatable proof-only rendering, and hardened agent-agnostic runbooks/skills.

**Architecture:** Harden the OBS capture boundary first with pixel-level screenshot validation and a fresh zero-credit preflight report. Record the browser with scale-inner geometry and no horizontal source crop, render it through a standalone proof composition, and integrate that approved composition into the existing 45-second promo. Keep gflow-cli unchanged; the consumer-side runner validates a rehearsal before `start.signal` and revalidates the exact live Chrome source immediately after gflow launches it.

**Tech Stack:** TypeScript 5.9, Node 22, Vitest, Zod, obs-websocket-js, Sharp, Remotion 4, React 19, PowerShell, Python Playwright, OBS Studio, FFmpeg/FFprobe, Python 3.13/pytest for the social-publisher skill contracts.

---

## Working directories and boundaries

- Media implementation: `C:\development\github\gflow-cli-remotion-v043-promo-wt`
- Agent-agnostic runbook/skills: `C:\development\github\social-publisher\.worktrees\gflow-promo-production-design`
- Read-only producer dependency: `C:\development\github\gflow-cli` — never modify it.
- Paid generation is a manual checkpoint in Task 9. Tasks 1–8 spend zero credits.
- Nothing in this plan publishes, schedules, uploads, or approves a social post.

## File structure

### gflow-cli-remotion

- `src/orchestrator/frame-validation.ts` — decode and assess OBS screenshots for black/near-uniform output.
- `src/orchestrator/capture-preflight.ts` — validate fresh profile-bound zero-credit preflight reports.
- `src/orchestrator/obs.ts` — expose source screenshots through the real/fake OBS adapters.
- `src/orchestrator/obs-session.ts` — provide a pre-record callback after scene preparation.
- `src/orchestrator/split-capture.ts` — define the approved 34/57/9 Option A portrait bands.
- `scripts/record-idle.mts` — write a non-black preflight screenshot and signed-by-hash report.
- `scripts/record-live-split.mts` — provide zero-credit rehearsal and live modes, require the preflight report, use scale-inner, eliminate horizontal crop, validate the browser source, and preserve evidence.
- `scripts/run-gflow-live.ps1` — support a zero-credit rehearsal display without executing generation.
- `src/remotion/promo/V043LiveProofBench.tsx` — standalone proof-only Option A composition.
- `src/remotion/promo/v043ProofConfig.ts` — proof duration, props defaults, and band constants.
- `src/remotion/promo/v043LaunchConfig.ts` — deterministic typewriter and bounded screenshot-pan helpers.
- `src/remotion/promo/V043LaunchPromo.tsx` — consume the proof composition and polishing helpers.
- `src/remotion/Root.tsx` — register `V043LiveProofBench`.
- `scripts/render-v043-proof.mts` — render the proof MP4, four checkpoint stills, and contact sheet.
- `tests/unit/frame-validation.test.ts` — black/near-uniform/valid frame contracts.
- `tests/unit/capture-preflight.test.ts` — profile and freshness contracts.
- `tests/unit/obs-session.test.ts` / `tests/unit/obs-adapter.test.ts` — screenshot and callback lifecycle.
- `tests/unit/split-capture.test.ts` — exact Option A geometry.
- `tests/unit/v043-launch-promo.test.ts` — typing, pan, assets, and proof contract.

### social-publisher

- `docs/runbooks/gflow-live-promo-capture.md` — executable rehearsal/live/render runbook.
- `skills/gflow-promo-production/SKILL.md` — end-to-end promotion workflow and proof gates.
- `skills/obs-terminal-capture/SKILL.md` — terminal gate/readability/cleanup lessons.
- `skills/obs-browser-capture/SKILL.md` — black-source validation and scale-inner framing lessons.
- `tests/test_gflow_promo_skill_contract.py` — runbook/production skill contract.
- `tests/test_obs_capture_skills_contract.py` — reusable OBS skill contract.

### Constraint resolution

The current terminal runner creates `start.signal` before gflow opens Chrome; the live Flow HWND does not exist earlier. Because this repo is forbidden from modifying gflow, the executable safety contract is:

1. a fresh zero-credit rehearsal must prove the same profile, OBS WebSocket path, WGC method, and Flow title binding are non-black;
2. `record-live-split.mts` refuses to create `start.signal` without that fresh passing report;
3. after gflow creates the exact live Chrome window, the recorder rebinds and validates it immediately;
4. failure of the live rebind marks the take unusable and preserves diagnostics, but does not claim it prevented an already-started generation.

This is the strongest fail-closed contract available without changing the producer.

---

### Task 1: Restore the existing lint baseline

**Files:**
- Modify: `src/remotion/promo/FullPipelinePromo.tsx:214-228,706-718`
- Modify: `src/remotion/promo/WorkflowPromo.tsx:512-522`

- [ ] **Step 1: Reproduce the baseline findings**

Run:

```powershell
pnpm lint
```

Expected: two `@remotion/from-0` errors and one `@remotion/non-pure-animation` warning.

- [ ] **Step 2: Remove the CSS transition from the spinner**

Change the spinner style in `FullPipelinePromo.tsx` from:

```tsx
opacity: doneOpacity < 1 ? 1 : 0,
transition: "opacity 0.3s",
```

to:

```tsx
opacity: doneOpacity < 1 ? 1 : 0,
```

The existing `doneOpacity` frame calculation remains the sole animation driver.

- [ ] **Step 3: Remove redundant zero-frame props**

Change:

```tsx
<Sequence from={0} durationInFrames={INTRO_F}>
```

to:

```tsx
<Sequence durationInFrames={INTRO_F}>
```

and change:

```tsx
<Sequence durationInFrames={BEAT_T2I_FRAMES} from={0}>
```

to:

```tsx
<Sequence durationInFrames={BEAT_T2I_FRAMES}>
```

- [ ] **Step 4: Verify lint, types, and focused existing tests**

Run:

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm test:ci
```

Expected: lint clean, TypeScript clean, 101 existing tests pass.

- [ ] **Step 5: Commit the baseline cleanup**

```powershell
git add src/remotion/promo/FullPipelinePromo.tsx src/remotion/promo/WorkflowPromo.tsx
git commit -m "fix: restore clean Remotion lint baseline"
```

---

### Task 2: Add pixel-level OBS frame validation

**Files:**
- Create: `src/orchestrator/frame-validation.ts`
- Create: `tests/unit/frame-validation.test.ts`
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

- [ ] **Step 1: Add the failing pure-pixel tests**

Create `tests/unit/frame-validation.test.ts`:

```ts
import { describe, expect, it } from "vitest";

import { assessRgbFrame } from "../../src/orchestrator/frame-validation";

describe("assessRgbFrame", () => {
  it("rejects an all-black OBS frame", () => {
    const pixels = new Uint8Array(64 * 64 * 3);
    const result = assessRgbFrame(pixels, 3);
    expect(result.visible).toBe(false);
    expect(result.reason).toContain("uniform");
  });

  it("rejects a near-uniform dark frame", () => {
    const pixels = new Uint8Array(64 * 64 * 3).fill(4);
    pixels[0] = 7;
    const result = assessRgbFrame(pixels, 3);
    expect(result.visible).toBe(false);
  });

  it("accepts a high-contrast application frame", () => {
    const pixels = new Uint8Array(64 * 64 * 3);
    for (let i = 0; i < pixels.length; i += 3) {
      const bright = (i / 3) % 8 === 0;
      pixels[i] = bright ? 235 : 8;
      pixels[i + 1] = bright ? 180 : 10;
      pixels[i + 2] = bright ? 80 : 12;
    }
    const result = assessRgbFrame(pixels, 3);
    expect(result.visible).toBe(true);
    expect(result.range).toBeGreaterThan(100);
    expect(result.brightRatio).toBeGreaterThan(0.01);
  });
});
```

- [ ] **Step 2: Run the test and confirm the missing-module failure**

```powershell
pnpm exec vitest run tests/unit/frame-validation.test.ts
```

Expected: FAIL because `frame-validation.ts` does not exist.

- [ ] **Step 3: Add Sharp as an explicit runtime dependency**

```powershell
pnpm add sharp@0.34.5
```

Expected: `package.json` lists `sharp` under `dependencies`; the already-resolved lockfile package becomes a direct dependency.

- [ ] **Step 4: Implement the validator**

Create `src/orchestrator/frame-validation.ts`:

```ts
import sharp from "sharp";

export type FrameAssessment = {
  visible: boolean;
  mean: number;
  standardDeviation: number;
  range: number;
  brightRatio: number;
  reason: string;
};

export function assessRgbFrame(data: Uint8Array, channels: number): FrameAssessment {
  if (channels < 3 || data.length === 0 || data.length % channels !== 0) {
    throw new Error("RGB frame data must contain complete pixels with at least 3 channels");
  }
  const luminances: number[] = [];
  let min = 255;
  let max = 0;
  let bright = 0;
  for (let offset = 0; offset < data.length; offset += channels) {
    const value = 0.2126 * data[offset]! + 0.7152 * data[offset + 1]! + 0.0722 * data[offset + 2]!;
    luminances.push(value);
    min = Math.min(min, value);
    max = Math.max(max, value);
    if (value >= 45) bright += 1;
  }
  const mean = luminances.reduce((sum, value) => sum + value, 0) / luminances.length;
  const variance = luminances.reduce((sum, value) => sum + (value - mean) ** 2, 0) / luminances.length;
  const standardDeviation = Math.sqrt(variance);
  const range = max - min;
  const brightRatio = bright / luminances.length;
  const visible = standardDeviation >= 8 && range >= 28 && brightRatio >= 0.01;
  return {
    visible,
    mean,
    standardDeviation,
    range,
    brightRatio,
    reason: visible ? "visible application detail" : "frame is black or near-uniform",
  };
}

export async function assessPngFrame(png: Buffer): Promise<FrameAssessment> {
  const { data, info } = await sharp(png)
    .resize(64, 64, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return assessRgbFrame(data, info.channels);
}

export function assertVisibleFrame(assessment: FrameAssessment, label: string): void {
  if (!assessment.visible) {
    throw new Error(
      `${label} failed visible-frame validation: ${assessment.reason}; ` +
        `stddev=${assessment.standardDeviation.toFixed(2)} range=${assessment.range.toFixed(2)} ` +
        `brightRatio=${assessment.brightRatio.toFixed(4)}`,
    );
  }
}
```

- [ ] **Step 5: Run the focused test and type-check**

```powershell
pnpm exec vitest run tests/unit/frame-validation.test.ts
pnpm exec tsc --noEmit
```

Expected: three tests pass and TypeScript is clean.

- [ ] **Step 6: Commit frame validation**

```powershell
git add package.json pnpm-lock.yaml src/orchestrator/frame-validation.ts tests/unit/frame-validation.test.ts
git commit -m "feat: reject black OBS source screenshots"
```

---

### Task 3: Expose OBS screenshots before recording

**Files:**
- Modify: `src/orchestrator/obs.ts`
- Modify: `src/orchestrator/obs-session.ts`
- Modify: `tests/unit/obs-adapter.test.ts`
- Modify: `tests/unit/obs-session.test.ts`

- [ ] **Step 1: Add failing adapter and lifecycle tests**

Append to `tests/unit/obs-session.test.ts`:

```ts
it("runs beforeRecording after scene preparation and before StartRecord", async () => {
  const fake = new FakeObsAdapter();
  await recordSession(
    {
      adapter: fake,
      masterPath: "/tmp/m.mp4",
      dryRun: true,
      beforeRecording: async ({ adapter, scene }) => {
        expect(scene.sourceName).toBe("flow-capture");
        await adapter.captureSourceScreenshot({
          sourceName: scene.sourceName,
          width: 1920,
          height: 1080,
        });
      },
    },
    async () => undefined,
  );
  expect(fake.calls.map(([name]) => name)).toEqual([
    "connect",
    "prepareBrowserScene",
    "captureSourceScreenshot",
    "startRecording",
    "stopRecording",
    "disconnect",
  ]);
});

it("never starts recording when beforeRecording rejects", async () => {
  const fake = new FakeObsAdapter();
  await expect(
    recordSession(
      {
        adapter: fake,
        masterPath: "/tmp/m.mp4",
        dryRun: true,
        beforeRecording: async () => {
          throw new Error("black browser source");
        },
      },
      async () => undefined,
    ),
  ).rejects.toThrow("black browser source");
  expect(fake.calls.map(([name]) => name)).toEqual([
    "connect",
    "prepareBrowserScene",
    "disconnect",
  ]);
});
```

- [ ] **Step 2: Run the lifecycle test and confirm it fails**

```powershell
pnpm exec vitest run tests/unit/obs-session.test.ts
```

Expected: FAIL because `beforeRecording` and `captureSourceScreenshot` do not exist.

- [ ] **Step 3: Extend the OBS adapter contract**

Add to `src/orchestrator/obs.ts`:

```ts
export type SourceScreenshotOptions = {
  sourceName: string;
  width: number;
  height: number;
};
```

Add this method to `ObsAdapter`:

```ts
captureSourceScreenshot(opts: SourceScreenshotOptions): Promise<Buffer>;
```

Implement it in `FakeObsAdapter`:

```ts
async captureSourceScreenshot(opts: SourceScreenshotOptions): Promise<Buffer> {
  this.calls.push(["captureSourceScreenshot", opts.sourceName, opts.width, opts.height]);
  return Buffer.from("fake-png");
}
```

Implement it in `RealObsAdapter`:

```ts
async captureSourceScreenshot(opts: SourceScreenshotOptions): Promise<Buffer> {
  const response = await this.obs.call("GetSourceScreenshot", {
    sourceName: opts.sourceName,
    imageFormat: "png",
    imageWidth: opts.width,
    imageHeight: opts.height,
    imageCompressionQuality: -1,
  });
  const encoded = response.imageData.split(",", 2)[1];
  if (!encoded) throw new Error("OBS returned an invalid screenshot data URL");
  return Buffer.from(encoded, "base64");
}
```

- [ ] **Step 4: Add the pre-record callback to `recordSession`**

Extend `RecordSessionOptions`:

```ts
beforeRecording?: (context: {
  adapter: ObsAdapter;
  scene: BrowserSceneOptions;
}) => Promise<void>;
```

After `prepareBrowserScene(sceneOpts)` and before `startRecording()`, add:

```ts
if (opts.beforeRecording !== undefined) {
  await opts.beforeRecording({ adapter, scene: sceneOpts });
}
```

- [ ] **Step 5: Verify focused OBS tests**

```powershell
pnpm exec vitest run tests/unit/obs-session.test.ts tests/unit/obs-adapter.test.ts
pnpm exec tsc --noEmit
```

Expected: all focused tests pass and TypeScript is clean.

- [ ] **Step 6: Commit the OBS screenshot boundary**

```powershell
git add src/orchestrator/obs.ts src/orchestrator/obs-session.ts tests/unit/obs-adapter.test.ts tests/unit/obs-session.test.ts
git commit -m "feat: validate OBS sources before recording"
```

---

### Task 4: Make zero-credit rehearsal a fresh, profile-bound gate

**Files:**
- Create: `src/orchestrator/capture-preflight.ts`
- Create: `tests/unit/capture-preflight.test.ts`
- Modify: `scripts/record-idle.mts`

- [ ] **Step 1: Add failing report-contract tests**

Create `tests/unit/capture-preflight.test.ts`:

```ts
import { describe, expect, it } from "vitest";

import { assertFreshCapturePreflight } from "../../src/orchestrator/capture-preflight";

const report = {
  schemaVersion: 1 as const,
  profile: "promo-denon82",
  passedAt: "2026-07-24T08:00:00.000Z",
  screenshotPath: "C:/capture/browser-preflight.png",
  screenshotSha256: "A".repeat(64),
  assessment: {
    visible: true,
    mean: 25,
    standardDeviation: 30,
    range: 220,
    brightRatio: 0.12,
    reason: "visible application detail",
  },
};

describe("assertFreshCapturePreflight", () => {
  it("accepts a recent passing report for the same profile", () => {
    expect(
      assertFreshCapturePreflight(report, "promo-denon82", Date.parse("2026-07-24T08:10:00.000Z")),
    ).toEqual(report);
  });

  it("rejects a different profile", () => {
    expect(() =>
      assertFreshCapturePreflight(report, "promo-ffroliva", Date.parse("2026-07-24T08:10:00.000Z")),
    ).toThrow("profile mismatch");
  });

  it("rejects a report older than fifteen minutes", () => {
    expect(() =>
      assertFreshCapturePreflight(report, "promo-denon82", Date.parse("2026-07-24T08:16:00.000Z")),
    ).toThrow("older than 15 minutes");
  });
});
```

- [ ] **Step 2: Run the report test and confirm failure**

```powershell
pnpm exec vitest run tests/unit/capture-preflight.test.ts
```

Expected: FAIL because the module does not exist.

- [ ] **Step 3: Implement the preflight schema and freshness check**

Create `src/orchestrator/capture-preflight.ts`:

```ts
import { z } from "zod";

import type { FrameAssessment } from "./frame-validation";

export const capturePreflightSchema = z.object({
  schemaVersion: z.literal(1),
  profile: z.string().regex(/^promo-[A-Za-z0-9_-]+$/),
  passedAt: z.string().datetime(),
  screenshotPath: z.string().min(1),
  screenshotSha256: z.string().regex(/^[A-F0-9]{64}$/),
  assessment: z.object({
    visible: z.literal(true),
    mean: z.number(),
    standardDeviation: z.number(),
    range: z.number(),
    brightRatio: z.number(),
    reason: z.string(),
  }),
});

export type CapturePreflight = z.infer<typeof capturePreflightSchema>;

export function assertFreshCapturePreflight(
  input: unknown,
  expectedProfile: string,
  nowMs = Date.now(),
): CapturePreflight {
  const report = capturePreflightSchema.parse(input);
  if (report.profile !== expectedProfile) {
    throw new Error(`capture preflight profile mismatch: ${report.profile} != ${expectedProfile}`);
  }
  const ageMs = nowMs - Date.parse(report.passedAt);
  if (ageMs < 0 || ageMs > 15 * 60 * 1000) {
    throw new Error("capture preflight is older than 15 minutes or has a future timestamp");
  }
  return report;
}

export function passingAssessment(assessment: FrameAssessment): FrameAssessment & { visible: true } {
  if (!assessment.visible) throw new Error("cannot write a passing report for an invisible frame");
  return { ...assessment, visible: true };
}
```

- [ ] **Step 4: Make `record-idle.mts` save and assess the source screenshot**

Add imports for `createHash`, `readFileSync`, `writeFileSync`, `assessPngFrame`, `assertVisibleFrame`, and `passingAssessment`. Before `recordSession`, declare:

```ts
const screenshotPath = join(outRoot, "browser-preflight.png");
let assessment: Awaited<ReturnType<typeof assessPngFrame>> | null = null;
```

Pass this callback to `recordSession`:

```ts
beforeRecording: async ({ adapter, scene }) => {
  const png = await adapter.captureSourceScreenshot({
    sourceName: scene.sourceName,
    width: scene.width,
    height: scene.height,
  });
  writeFileSync(screenshotPath, png);
  assessment = await assessPngFrame(png);
  assertVisibleFrame(assessment, "zero-credit Flow browser source");
},
```

After the session succeeds, write `capture-preflight.json`:

```ts
if (assessment === null) throw new Error("record-idle produced no frame assessment");
writeFileSync(
  join(outRoot, "capture-preflight.json"),
  JSON.stringify(
    {
      schemaVersion: 1,
      profile,
      passedAt: new Date().toISOString(),
      screenshotPath,
      screenshotSha256: createHash("sha256").update(readFileSync(screenshotPath)).digest("hex").toUpperCase(),
      assessment: passingAssessment(assessment),
    },
    null,
    2,
  ),
  "utf8",
);
```

- [ ] **Step 5: Verify report tests, types, and dry-run-compatible tests**

```powershell
pnpm exec vitest run tests/unit/capture-preflight.test.ts tests/unit/frame-validation.test.ts tests/unit/obs-session.test.ts
pnpm exec tsc --noEmit
```

Expected: all focused tests pass.

- [ ] **Step 6: Commit the preflight report gate**

```powershell
git add src/orchestrator/capture-preflight.ts tests/unit/capture-preflight.test.ts scripts/record-idle.mts
git commit -m "feat: issue fresh OBS capture preflight reports"
```

---

### Task 5: Implement approved Option A capture geometry

**Files:**
- Modify: `src/orchestrator/split-capture.ts`
- Modify: `tests/unit/split-capture.test.ts`
- Modify: `scripts/record-live-split.mts`
- Modify: `scripts/run-gflow-live.ps1`
- Modify: `types/promo-prompts.ts`

- [ ] **Step 1: Replace the old two-band expectation with Option A**

Update the primary test in `tests/unit/split-capture.test.ts`:

```ts
it("partitions 9:16 into the approved 34/57/9 evidence bands", () => {
  const layout = buildEvidenceSplitLayout({ width: 1080, height: 1920 });
  expect(layout).toEqual({
    terminal: { positionX: 0, positionY: 0, boundsWidth: 1080, boundsHeight: 653 },
    browser: { positionX: 0, positionY: 653, boundsWidth: 1080, boundsHeight: 1094 },
    provenance: { positionX: 0, positionY: 1747, boundsWidth: 1080, boundsHeight: 173 },
  });
});
```

- [ ] **Step 2: Run the split test and confirm failure**

```powershell
pnpm exec vitest run tests/unit/split-capture.test.ts
```

Expected: FAIL because `buildEvidenceSplitLayout` does not exist.

- [ ] **Step 3: Implement the three-band layout**

Add to `src/orchestrator/split-capture.ts`:

```ts
export interface EvidenceSplitLayout {
  terminal: CapturePanel;
  browser: CapturePanel;
  provenance: CapturePanel;
}

export function buildEvidenceSplitLayout({
  width,
  height,
}: {
  width: number;
  height: number;
}): EvidenceSplitLayout {
  const terminalHeight = Math.round(height * 0.34);
  const provenanceHeight = Math.round(height * 0.09);
  const browserHeight = height - terminalHeight - provenanceHeight;
  return {
    terminal: {
      positionX: 0,
      positionY: 0,
      boundsWidth: width,
      boundsHeight: terminalHeight,
    },
    browser: {
      positionX: 0,
      positionY: terminalHeight,
      boundsWidth: width,
      boundsHeight: browserHeight,
    },
    provenance: {
      positionX: 0,
      positionY: terminalHeight + browserHeight,
      boundsWidth: width,
      boundsHeight: provenanceHeight,
    },
  };
}
```

Keep `buildVerticalSplitLayout` only if another caller still imports it; otherwise remove it and its obsolete ratio test.

- [ ] **Step 4: Require a fresh preflight in live mode**

Add `--mode`, `--profile`, `--preflight-report`, and `--record-seconds` options to `record-live-split.mts`:

```ts
"mode": { type: "string", default: "live" },
"profile": { type: "string" },
"preflight-report": { type: "string" },
"record-seconds": { type: "string", default: "8" },
```

Validate them before connecting to OBS:

```ts
if (!values.profile || !values["preflight-report"]) {
  throw new Error("--profile and --preflight-report are required");
}
const mode = values.mode;
if (mode !== "rehearsal" && mode !== "live") {
  throw new Error("--mode must be rehearsal or live");
}
const recordSeconds = Number(values["record-seconds"]);
if (!Number.isFinite(recordSeconds) || recordSeconds <= 0) {
  throw new Error("--record-seconds must be positive");
}
const preflight = assertFreshCapturePreflight(
  JSON.parse(readFileSync(resolve(values["preflight-report"]), "utf8")),
  values.profile,
);
const preflightPng = readFileSync(preflight.screenshotPath);
const preflightSha256 = createHash("sha256").update(preflightPng).digest("hex").toUpperCase();
if (preflightSha256 !== preflight.screenshotSha256) {
  throw new Error("capture preflight screenshot hash mismatch");
}
assertVisibleFrame(await assessPngFrame(preflightPng), "fresh zero-credit preflight screenshot");
console.log(`[capture] accepted preflight ${preflight.passedAt} for ${preflight.profile}`);
```

Import `FrameAssessment`, `assessPngFrame`, and `assertVisibleFrame` from `frame-validation.ts`. This makes the report a verifiable gate rather than trusting JSON fields alone.

- [ ] **Step 5: Apply scale-inner and top-only privacy cleanup**

Replace `buildVerticalSplitLayout(...)` with `buildEvidenceSplitLayout({ width: 1080, height: 1920 })`.

For the browser transform, replace:

```ts
boundsType: "OBS_BOUNDS_SCALE_OUTER",
```

with:

```ts
boundsType: "OBS_BOUNDS_SCALE_INNER",
```

Replace the old crop settings with:

```ts
filterSettings: {
  relative: true,
  left: 0,
  top: 210,
  right: 0,
  bottom: 0,
},
```

Save the browser source screenshot after this filter and assess it:

```ts
const browserPng = await saveScreenshot(browserSource, "02-browser-bound.png", 1920, 870);
const browserAssessment = await assessPngFrame(browserPng);
assertVisibleFrame(browserAssessment, "live Flow browser source");
```

Change `saveScreenshot` to return the decoded `Buffer` and accept width/height arguments. The scene screenshots continue using 1080×1920.

Extract the repeated browser work into this local function inside the script:

```ts
async function bindAndValidateBrowser(): Promise<FrameAssessment> {
  browserWindow = await waitForFlowWindow(60_000);
  await bindWindow(browserSource, browserWindow);
  await applyTopOnlyBrowserCrop(browserSource, 210);
  await sleep(1_500);
  const browserPng = await saveScreenshot(browserSource, "02-browser-bound.png", 1920, 870);
  const result = await assessPngFrame(browserPng);
  assertVisibleFrame(result, `${mode} Flow browser source`);
  return result;
}
```

Implement `applyTopOnlyBrowserCrop` with the existing create-or-update filter calls and fixed settings `{ left: 0, top: 210, right: 0, bottom: 0 }`.

- [ ] **Step 6: Branch the recorder lifecycle without ever releasing a rehearsal gate**

After applying the terminal/browser transforms:

```ts
let browserAssessment: FrameAssessment;
if (mode === "rehearsal") {
  browserAssessment = await bindAndValidateBrowser();
}

await obs.call("SetCurrentProgramScene", { sceneName });
await saveScreenshot(sceneName, "01-terminal-preflight.png", 1080, 1920);
await obs.call("StartRecord");
recording = true;
await waitForRecordingActive(10_000);

if (mode === "rehearsal") {
  await sleep(recordSeconds * 1_000);
} else {
  writeFileSync(gatePath, new Date().toISOString(), "utf8");
  console.log(`[capture] recording started; released ${basename(gatePath)}`);
  browserAssessment = await bindAndValidateBrowser();
  await waitForFile(donePath, maxMs);
  await sleep(6_000);
}

await saveScreenshot(sceneName, "03-live-run-final.png", 1080, 1920);
```

In rehearsal mode, do not create `start.signal` and do not wait for `done.signal`. The separately launched `run-gflow-live.ps1 -Rehearsal` and `flow_idle.py` processes only supply real windows for the bounded recording interval.

- [ ] **Step 7: Record truthful manifest geometry**

Replace the manifest crop with:

```ts
privacyCrop: { left: 0, top: 210, right: 0, bottom: 0 },
fitMode: "OBS_BOUNDS_SCALE_INNER",
bands: { terminal: 0.34, browser: 0.57, provenance: 0.09 },
preflightReport: resolve(values["preflight-report"]),
browserAssessment,
mode,
```

- [ ] **Step 8: Add a rehearsal-only terminal mode**

Add these parameters to `run-gflow-live.ps1`:

```powershell
[switch]$Rehearsal,
[int]$RehearsalHoldSeconds = 45
```

Immediately after printing the recorder preflight text, add:

```powershell
if ($Rehearsal) {
    Write-Host "ZERO-CREDIT REHEARSAL / NO GENERATION" -ForegroundColor Yellow
    Write-Host "PS> gflow --version" -ForegroundColor White
    & gflow --version
    Write-Host "PS> gflow image t2i `"$Prompt`"" -ForegroundColor White
    Write-Host "    --aspect $Aspect --model $Model --count 1 --profile $ProfileName" -ForegroundColor White
    Start-Sleep -Seconds $RehearsalHoldSeconds
    Set-Content -LiteralPath $exitCodePath -Value 0 -Encoding ascii
    return
}
```

Place this branch before the `start.signal` wait loop. The existing `finally` block writes `done.signal`, sleeps for its closing tail, and stops the transcript exactly once. This mode displays real installed-version evidence but never invokes `gflow image t2i`.

Append this already-reviewed public-safe prompt to `PROMO_PROMPTS` so the rehearsal and the single paid run show the exact same permitted command:

```ts
"a luminous hummingbird hovering beside a trumpet flower, cinematic macro photography",
```

- [ ] **Step 9: Verify layout, scripts, types, and CI tests**

```powershell
pnpm exec vitest run tests/unit/split-capture.test.ts tests/unit/capture-preflight.test.ts tests/unit/frame-validation.test.ts
pnpm exec tsc --noEmit
pnpm lint
pnpm test:ci
```

Expected: all checks pass.

- [ ] **Step 10: Commit Option A capture geometry**

```powershell
git add src/orchestrator/split-capture.ts tests/unit/split-capture.test.ts scripts/record-live-split.mts scripts/run-gflow-live.ps1 types/promo-prompts.ts
git commit -m "feat: capture full Flow viewport in Option A layout"
```

---

### Task 6: Build the isolated proof composition

**Files:**
- Create: `src/remotion/promo/v043ProofConfig.ts`
- Create: `src/remotion/promo/V043LiveProofBench.tsx`
- Modify: `src/remotion/Root.tsx`
- Modify: `tests/unit/v043-launch-promo.test.ts`
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

- [ ] **Step 1: Add the failing proof contract**

Add to `tests/unit/v043-launch-promo.test.ts`:

```ts
import {
  V043_PROOF_DURATION_FRAMES,
  V043_PROOF_PLAYBACK_RATE,
  V043_PROOF_BANDS,
} from "../../src/remotion/promo/v043ProofConfig";

it("defines the approved 12-second Option A proof", () => {
  expect(V043_PROOF_DURATION_FRAMES).toBe(360);
  expect(V043_PROOF_PLAYBACK_RATE).toBe(2.6);
  expect(V043_PROOF_BANDS).toEqual({ terminal: 0.34, browser: 0.57, provenance: 0.09 });
});
```

- [ ] **Step 2: Run the contract and confirm failure**

```powershell
pnpm exec vitest run tests/unit/v043-launch-promo.test.ts
```

Expected: FAIL because `v043ProofConfig.ts` does not exist.

- [ ] **Step 3: Add the matching Remotion media package**

Run Remotion's version-safe installer:

```powershell
pnpm exec remotion add @remotion/media
```

Expected: `@remotion/media` is added at the project's Remotion version (`4.0.467`) and `pnpm-lock.yaml` is updated.

- [ ] **Step 4: Create the proof config**

Create `src/remotion/promo/v043ProofConfig.ts`:

```ts
import { z } from "zod";

import { V043_ASSETS } from "./v043LaunchConfig";

export const V043_PROOF_DURATION_FRAMES = 360;
export const V043_PROOF_PLAYBACK_RATE = 2.6;
export const V043_PROOF_BANDS = { terminal: 0.34, browser: 0.57, provenance: 0.09 } as const;

export const v043LiveProofSchema = z.object({
  liveCapture: z.string().default(V043_ASSETS.liveCapture),
  sourceStartFrame: z.number().int().nonnegative().default(0),
  playbackRate: z.number().min(1).max(4).default(V043_PROOF_PLAYBACK_RATE),
});

export type V043LiveProofProps = z.infer<typeof v043LiveProofSchema>;
```

- [ ] **Step 5: Create the Option A component**

Create `src/remotion/promo/V043LiveProofBench.tsx`:

```tsx
import { Video } from "@remotion/media";
import type { FC } from "react";
import { AbsoluteFill, staticFile } from "remotion";

import type { V043LiveProofProps } from "./v043ProofConfig";

const MONO = '"Cascadia Code", "JetBrains Mono", Consolas, monospace';

export const V043LiveProofBench: FC<V043LiveProofProps> = ({
  liveCapture,
  sourceStartFrame,
  playbackRate,
}) => (
  <AbsoluteFill style={{ backgroundColor: "#050605" }}>
    <Video
      src={staticFile(liveCapture)}
      trimBefore={sourceStartFrame}
      playbackRate={playbackRate}
      muted
      style={{ width: "100%", height: "100%", objectFit: "contain" }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: "9%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderTop: "1px solid rgba(244,181,95,.35)",
        background: "rgba(5,6,5,.96)",
        color: "#e8c793",
        fontFamily: MONO,
        fontSize: 24,
        letterSpacing: 1.8,
        textTransform: "uppercase",
      }}
    >
      live e2e · gflow 0.43.0 · obs window capture · {playbackRate.toFixed(1)}×
    </div>
  </AbsoluteFill>
);
```

- [ ] **Step 6: Register the proof composition**

Import the component/config in `src/remotion/Root.tsx` and add before `GflowLaunchV043`:

```tsx
<Composition
  id="V043LiveProofBench"
  component={V043LiveProofBench}
  durationInFrames={V043_PROOF_DURATION_FRAMES}
  fps={V043_FPS}
  width={V043_WIDTH}
  height={V043_HEIGHT}
  schema={v043LiveProofSchema}
  defaultProps={{
    liveCapture: V043_ASSETS.liveCapture,
    sourceStartFrame: 0,
    playbackRate: V043_PROOF_PLAYBACK_RATE,
  }}
/>
```

- [ ] **Step 7: Run the contract, types, lint, and one still**

```powershell
pnpm exec vitest run tests/unit/v043-launch-promo.test.ts
pnpm exec tsc --noEmit
pnpm lint
pnpm exec remotion still src/remotion/index.ts V043LiveProofBench out/v043-proof-dev.png --frame=120
```

Expected: tests/types/lint pass and the still is 1080×1920 with the provenance label outside the browser band.

- [ ] **Step 8: Commit the isolated proof composition**

```powershell
git add package.json pnpm-lock.yaml src/remotion/promo/v043ProofConfig.ts src/remotion/promo/V043LiveProofBench.tsx src/remotion/Root.tsx tests/unit/v043-launch-promo.test.ts
git commit -m "feat: add isolated v0.43 live proof composition"
```

---

### Task 7: Fix hook typing and bounded website/docs pans

**Files:**
- Modify: `src/remotion/promo/v043LaunchConfig.ts`
- Modify: `src/remotion/promo/V043LaunchPromo.tsx`
- Modify: `tests/unit/v043-launch-promo.test.ts`

- [ ] **Step 1: Add failing timing and pan tests**

Add imports and tests:

```ts
import {
  clampedImagePan,
  typedCharacterCount,
  V043_SCREENSHOT_GEOMETRY,
} from "../../src/remotion/promo/v043LaunchConfig";

it("types gflow at an even six-frame cadence", () => {
  expect([52, 58, 64, 70, 76, 82].map((frame) => typedCharacterCount(frame, 52, 6, 5))).toEqual([
    0, 1, 2, 3, 4, 5,
  ]);
});

it("never pans an image beyond its scaled overflow", () => {
  expect(clampedImagePan(V043_SCREENSHOT_GEOMETRY.landing)).toBe(210);
  expect(clampedImagePan(V043_SCREENSHOT_GEOMETRY.docs)).toBeGreaterThan(11);
  expect(clampedImagePan(V043_SCREENSHOT_GEOMETRY.docs)).toBeLessThan(12);
});
```

- [ ] **Step 2: Run the contract and confirm failure**

```powershell
pnpm exec vitest run tests/unit/v043-launch-promo.test.ts
```

Expected: FAIL because the helpers do not exist.

- [ ] **Step 3: Add deterministic helpers and asset geometry**

Append to `v043LaunchConfig.ts`:

```ts
export function typedCharacterCount(
  frame: number,
  startFrame: number,
  framesPerCharacter: number,
  length: number,
): number {
  return Math.max(0, Math.min(length, Math.floor((frame - startFrame) / framesPerCharacter)));
}

export type ScreenshotGeometry = {
  sourceWidth: number;
  sourceHeight: number;
  renderWidth: number;
  viewportHeight: number;
  requestedPan: number;
};

export const V043_SCREENSHOT_GEOMETRY = {
  landing: { sourceWidth: 1440, sourceHeight: 3270, renderWidth: 760, viewportHeight: 1068, requestedPan: 210 },
  docs: { sourceWidth: 1440, sourceHeight: 1894, renderWidth: 760, viewportHeight: 988, requestedPan: 210 },
} satisfies Record<string, ScreenshotGeometry>;

export function clampedImagePan(geometry: ScreenshotGeometry): number {
  const scaledHeight = (geometry.sourceHeight / geometry.sourceWidth) * geometry.renderWidth;
  return Math.min(geometry.requestedPan, Math.max(0, scaledHeight - geometry.viewportHeight));
}
```

- [ ] **Step 4: Separate typing from entrance easing**

Replace:

```ts
const typed = "gflow".slice(0, Math.floor(enter(frame, 52, 38) * 5));
```

with:

```ts
const typed = "gflow".slice(0, typedCharacterCount(frame, 52, 6, 5));
```

- [ ] **Step 5: Give each `BrowserCard` a bounded pan**

Add `maxPan: number` to `BrowserCard` props and replace the shared scroll with:

```ts
const scroll = interpolate(frame, [delay + 30, 168], [0, -maxPan], clamp);
```

Pass:

```tsx
maxPan={clampedImagePan(V043_SCREENSHOT_GEOMETRY.landing)}
```

to the landing card and:

```tsx
maxPan={clampedImagePan(V043_SCREENSHOT_GEOMETRY.docs)}
```

to the docs card.

- [ ] **Step 6: Verify tests and targeted stills**

```powershell
pnpm exec vitest run tests/unit/v043-launch-promo.test.ts
pnpm exec tsc --noEmit
pnpm lint
pnpm exec remotion still src/remotion/index.ts GflowLaunchV043 out/v043-hook-fluid.png --frame=62
pnpm exec remotion still src/remotion/index.ts GflowLaunchV043 out/v043-docs-end.png --frame=285
```

Expected: the hook frame shows a mid-word state with even cadence; the docs end frame contains no white bottom.

- [ ] **Step 7: Commit the polish fixes**

```powershell
git add src/remotion/promo/v043LaunchConfig.ts src/remotion/promo/V043LaunchPromo.tsx tests/unit/v043-launch-promo.test.ts
git commit -m "fix: polish v0.43 typing and screenshot motion"
```

---

### Task 8: Add a repeatable proof-only render command

**Files:**
- Create: `scripts/render-v043-proof.mts`
- Create: `tests/unit/v043-proof-render.test.ts`
- Modify: `package.json`
- Modify: `.gitignore`

- [ ] **Step 1: Add a failing script-contract test**

Create `tests/unit/v043-proof-render.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("render-v043-proof", () => {
  const source = readFileSync("scripts/render-v043-proof.mts", "utf8");

  it("renders only the proof composition and four checkpoints", () => {
    expect(source).toContain("V043LiveProofBench");
    for (const frame of [30, 120, 240, 330]) expect(source).toContain(String(frame));
    expect(source).toContain("contact-sheet.png");
  });
});
```

- [ ] **Step 2: Run the test and confirm failure**

```powershell
pnpm exec vitest run tests/unit/v043-proof-render.test.ts
```

Expected: FAIL because the script does not exist.

- [ ] **Step 3: Create the render script**

Create `scripts/render-v043-proof.mts` with fixed composition/checkpoint commands and validated operator inputs:

```ts
#!/usr/bin/env tsx
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    out: { type: "string" },
    capture: { type: "string", default: "promo/v043-live/gflow-0.43.0-live-master.mp4" },
    "source-start-frame": { type: "string", default: "0" },
  },
});
if (!values.out) throw new Error("--out is required");
const sourceStartFrame = Number(values["source-start-frame"]);
if (!Number.isInteger(sourceStartFrame) || sourceStartFrame < 0) {
  throw new Error("--source-start-frame must be a non-negative integer");
}
const out = resolve(values.out);
mkdirSync(out, { recursive: true });
const props = JSON.stringify({
  liveCapture: values.capture,
  sourceStartFrame,
  playbackRate: 2.6,
});

function run(command: string, args: string[]): void {
  const result = spawnSync(command, args, { stdio: "inherit", shell: false });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} exited ${result.status}`);
}

const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const ffmpeg = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";

run(pnpm, [
  "exec", "remotion", "render", "src/remotion/index.ts", "V043LiveProofBench",
  join(out, "proof-option-a.mp4"), "--props", props, "--codec", "h264", "--crf", "18",
]);

const checkpoints = [
  ["establish", 30],
  ["manipulation", 120],
  ["progress", 240],
  ["resolve", 330],
] as const;
for (const [name, frame] of checkpoints) {
  run(pnpm, [
    "exec", "remotion", "still", "src/remotion/index.ts", "V043LiveProofBench",
    join(out, `${name}.png`), "--frame", String(frame), "--props", props,
  ]);
}
run(ffmpeg, [
  "-y",
  ...checkpoints.flatMap(([name]) => ["-i", join(out, `${name}.png`)]),
  "-filter_complex",
  "[0:v]scale=540:960[a];[1:v]scale=540:960[b];[2:v]scale=540:960[c];[3:v]scale=540:960[d];[a][b]hstack[top];[c][d]hstack[bottom];[top][bottom]vstack",
  join(out, "contact-sheet.png"),
]);
```

- [ ] **Step 4: Add the package script**

Add:

```json
"render:v043-proof": "tsx scripts/render-v043-proof.mts"
```

to `package.json` scripts.

Add the proof-only scratch media directory to `.gitignore`:

```gitignore
/public/promo/v043-rehearsal/
```

The tracked final assets remain under `public/promo/v043-live/`; only zero-credit rehearsal copies are ignored.

- [ ] **Step 5: Verify the script contract and dry argument rejection**

```powershell
pnpm exec vitest run tests/unit/v043-proof-render.test.ts
pnpm render:v043-proof --source-start-frame -1 --out out/invalid
```

Expected: the test passes; the invalid invocation exits non-zero before rendering.

- [ ] **Step 6: Commit the proof renderer**

```powershell
git add .gitignore scripts/render-v043-proof.mts tests/unit/v043-proof-render.test.ts package.json
git commit -m "feat: add repeatable v0.43 proof renderer"
```

---

### Task 9: Run the zero-credit rehearsal and stop for paid approval

**Files:**
- Output only: `C:\Users\ffrol\gflow-output\promo\v043-option-a-rehearsal-*`
- Output only: `out/v043-option-a-rehearsal-*`

- [ ] **Step 1: Confirm no OBS output is active and no stale profile process exists**

```powershell
Get-Process obs64,chrome,powershell,WindowsTerminal -ErrorAction SilentlyContinue |
  Select-Object ProcessName,Id,MainWindowTitle
```

Do not kill unrelated processes. Close only the known rehearsal Chrome/profile process if it exists.

- [ ] **Step 2: Run a fresh browser-only non-black preflight as a detached process**

```powershell
$preflightId = "v043-option-a-preflight-" + (Get-Date -Format "yyyyMMdd-HHmmss")
$preflightDir = Join-Path "$env:USERPROFILE\gflow-output\promo" $preflightId
New-Item -ItemType Directory -Path $preflightDir | Out-Null
$preflightStdout = Join-Path $preflightDir "record-idle.stdout.log"
$preflightStderr = Join-Path $preflightDir "record-idle.stderr.log"
$envFile = "C:\development\github\gflow-cli-remotion\.env"
$line = Get-Content -LiteralPath $envFile | Where-Object { $_ -match '^OBS_WS_PASSWORD=' } | Select-Object -First 1
$env:OBS_WS_PASSWORD = ($line -split '=',2)[1].Trim().Trim('"').Trim("'")
$preflightProc = Start-Process pnpm.cmd -ArgumentList @(
  "tsx", "scripts/record-idle.mts", "--profile", "promo-denon82",
  "--record-seconds", "8", "--ready-timeout-seconds", "60",
  "--run-id", $preflightId
) -WorkingDirectory (Get-Location) -WindowStyle Hidden `
  -RedirectStandardOutput $preflightStdout -RedirectStandardError $preflightStderr -PassThru
Remove-Item Env:OBS_WS_PASSWORD
$preflightProc | Select-Object Id,HasExited
```

Poll that PID and the two log files in separate 10–15 second checks. Do not run a render, test suite, or second browser while it is active. Expected: it exits zero after Chrome closes naturally, releasing the profile lock, and writes `browser-preflight.png`, `capture-preflight.json`, and a non-black `master.mp4`.

- [ ] **Step 3: Inspect the browser-only preflight evidence**

```powershell
$preflightReport = Join-Path $preflightDir "capture-preflight.json"
Get-Content -Raw $preflightReport
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt `
  -show_entries format=duration,size -of json (Join-Path $preflightDir "master.mp4")
Get-FileHash -Algorithm SHA256 (Join-Path $preflightDir "browser-preflight.png")
```

Open `browser-preflight.png` and sample at least two frames from `master.mp4`. Require the full Flow viewport, a matching screenshot hash, and no black frames. If validation rejects, preserve the directory and repair OBS before continuing.

- [ ] **Step 4: Launch the real terminal and Flow windows without invoking generation**

```powershell
$rehearsalId = "v043-option-a-rehearsal-" + (Get-Date -Format "yyyyMMdd-HHmmss")
$rehearsalDir = Join-Path "$env:USERPROFILE\gflow-output\promo" $rehearsalId
New-Item -ItemType Directory -Path $rehearsalDir | Out-Null
$terminalTitle = "GFLOW-V043-REHEARSAL-$rehearsalId"
$prompt = "a luminous hummingbird hovering beside a trumpet flower, cinematic macro photography"
$runner = Join-Path (Get-Location) "scripts\run-gflow-live.ps1"
$payload = "& '$runner' -CaptureDir '$rehearsalDir' -TerminalTitle '$terminalTitle' -Prompt '$prompt' -ProfileName 'promo-denon82' -Aspect '9:16' -Model 'nano2' -Rehearsal -RehearsalHoldSeconds 120"
$encoded = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($payload))
$terminalProc = Start-Process wt.exe -ArgumentList @(
  "new-tab", "--title", $terminalTitle,
  "powershell.exe", "-NoProfile", "-EncodedCommand", $encoded
) -PassThru

$flowStdout = Join-Path $rehearsalDir "flow-idle.stdout.log"
$flowStderr = Join-Path $rehearsalDir "flow-idle.stderr.log"
$flowProc = Start-Process uv.exe -ArgumentList @(
  "run", "--with", "playwright", "python", "scripts/capture/flow_idle.py",
  "--profile", "promo-denon82", "--seconds", "120"
) -WorkingDirectory (Get-Location) -WindowStyle Hidden `
  -RedirectStandardOutput $flowStdout -RedirectStandardError $flowStderr -PassThru
$terminalProc,$flowProc | Select-Object Id,ProcessName,HasExited
```

The terminal shows the real installed `gflow --version` and exact allow-listed command, but its rehearsal branch never calls `gflow image t2i`. The separate Playwright process opens the authenticated Flow page without submitting a prompt.

- [ ] **Step 5: Capture the exact 34/57/9 two-window rehearsal master**

```powershell
$recorderStdout = Join-Path $rehearsalDir "recorder.stdout.log"
$recorderStderr = Join-Path $rehearsalDir "recorder.stderr.log"
$line = Get-Content -LiteralPath $envFile | Where-Object { $_ -match '^OBS_WS_PASSWORD=' } | Select-Object -First 1
$env:OBS_WS_PASSWORD = ($line -split '=',2)[1].Trim().Trim('"').Trim("'")
$recorderProc = Start-Process pnpm.cmd -ArgumentList @(
  "tsx", "scripts/record-live-split.mts",
  "--mode", "rehearsal",
  "--profile", "promo-denon82",
  "--preflight-report", $preflightReport,
  "--record-seconds", "8",
  "--out", $rehearsalDir,
  "--terminal-title", $terminalTitle,
  "--terminal-exe", "WindowsTerminal.exe",
  "--gflow-version", "0.43.0",
  "--max-ms", "300000"
) -WorkingDirectory (Get-Location) -WindowStyle Hidden `
  -RedirectStandardOutput $recorderStdout -RedirectStandardError $recorderStderr -PassThru
Remove-Item Env:OBS_WS_PASSWORD
$recorderProc | Select-Object Id,HasExited
```

Poll the recorder PID/logs independently every 10–15 seconds. After it exits zero, allow `flow_idle.py` and the rehearsal terminal to close naturally; confirm there is no `chrome.exe` command line containing `profile_promo-denon82` before reusing the profile. Never terminate unrelated Chrome or terminal processes.

- [ ] **Step 6: Render the proof composition from the two-window rehearsal master**

```powershell
$rehearsalMaster = Join-Path $rehearsalDir "gflow-0.43.0-live-master.mp4"
$rehearsalManifest = Join-Path $rehearsalDir "capture-manifest.json"
Get-Content -Raw $rehearsalManifest
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt `
  -show_entries format=duration,size -of json $rehearsalMaster

$scratchPublic = "public\promo\v043-rehearsal"
New-Item -ItemType Directory -Path $scratchPublic -Force | Out-Null
Copy-Item -LiteralPath $rehearsalMaster -Destination (Join-Path $scratchPublic "master.mp4") -Force
$reviewOut = "out\$rehearsalId-review"
New-Item -ItemType Directory -Path $reviewOut -Force | Out-Null
$renderStdout = Join-Path $reviewOut "render.stdout.log"
$renderStderr = Join-Path $reviewOut "render.stderr.log"
$renderProc = Start-Process pnpm.cmd -ArgumentList @(
  "render:v043-proof", "--out", $reviewOut,
  "--capture", "promo/v043-rehearsal/master.mp4",
  "--source-start-frame", "0"
) -WorkingDirectory (Get-Location) -WindowStyle Hidden `
  -RedirectStandardOutput $renderStdout -RedirectStandardError $renderStderr -PassThru
$renderProc | Select-Object Id,HasExited
```

Poll only this render PID/log pair until completion. The proof input is the portrait OBS master containing both real windows—not the browser-only `record-idle` master.

- [ ] **Step 7: Review all four stills and the short MP4**

Require:

- terminal band is readable;
- the entire Flow width is visible;
- address/warning pixels are absent;
- the provenance strip covers no Flow controls;
- no browser or terminal source is stretched;
- media is non-black throughout.

- [ ] **Step 8: Explicit paid-run checkpoint**

Stop execution and ask the operator:

> “Option A zero-credit rehearsal passed. Approve one fresh gflow 0.43.0 image generation for the final same-run proof capture?”

Do not proceed without an explicit affirmative answer in the current session.

---

### Task 10: Capture one fresh live run and integrate it

**Files:**
- Replace: `public/promo/v043-live/gflow-0.43.0-live-master.mp4`
- Replace: `public/promo/v043-live/generated-hummingbird.jpg`
- Modify: `src/remotion/promo/V043LaunchPromo.tsx`
- Modify: `src/remotion/promo/v043LaunchConfig.ts`
- Modify: `tests/unit/v043-launch-promo.test.ts`

- [ ] **Step 1: Verify exact installed release and profile marker**

```powershell
gflow --version
Get-Content "$env:LOCALAPPDATA\ffroliva\gflow-cli\profile_promo-denon82\.gflow_browser_strategy"
```

Expected: `gflow, version 0.43.0` and `chrome`.

- [ ] **Step 2: Issue a new zero-credit preflight after paid approval**

The Task 9 report will normally be older than 15 minutes after operator review, so never reuse it. Run a new browser-only preflight immediately before the live take:

```powershell
$freshPreflightId = "v043-live-preflight-" + (Get-Date -Format "yyyyMMdd-HHmmss")
$freshPreflightDir = Join-Path "$env:USERPROFILE\gflow-output\promo" $freshPreflightId
New-Item -ItemType Directory -Path $freshPreflightDir | Out-Null
$freshPreflightStdout = Join-Path $freshPreflightDir "record-idle.stdout.log"
$freshPreflightStderr = Join-Path $freshPreflightDir "record-idle.stderr.log"
$envFile = "C:\development\github\gflow-cli-remotion\.env"
$line = Get-Content -LiteralPath $envFile | Where-Object { $_ -match '^OBS_WS_PASSWORD=' } | Select-Object -First 1
$env:OBS_WS_PASSWORD = ($line -split '=',2)[1].Trim().Trim('"').Trim("'")
$freshPreflightProc = Start-Process pnpm.cmd -ArgumentList @(
  "tsx", "scripts/record-idle.mts", "--profile", "promo-denon82",
  "--record-seconds", "8", "--ready-timeout-seconds", "60",
  "--run-id", $freshPreflightId
) -WorkingDirectory (Get-Location) -WindowStyle Hidden `
  -RedirectStandardOutput $freshPreflightStdout -RedirectStandardError $freshPreflightStderr -PassThru
Remove-Item Env:OBS_WS_PASSWORD
```

Poll until exit zero, inspect its screenshot/report, and confirm the profile's Chrome process closes naturally. Set:

```powershell
$freshPreflightReport = Join-Path $freshPreflightDir "capture-preflight.json"
Get-Content -Raw $freshPreflightReport
```

- [ ] **Step 3: Create a fresh live directory and launch the gated terminal**

```powershell
$liveId = "v043-option-a-live-" + (Get-Date -Format "yyyyMMdd-HHmmss")
$liveDir = Join-Path "$env:USERPROFILE\gflow-output\promo" $liveId
New-Item -ItemType Directory -Path $liveDir | Out-Null
$terminalTitle = "GFLOW-V043-LIVE-$liveId"
$prompt = "a luminous hummingbird hovering beside a trumpet flower, cinematic macro photography"
$runner = Join-Path (Get-Location) "scripts\run-gflow-live.ps1"
$payload = "& '$runner' -CaptureDir '$liveDir' -TerminalTitle '$terminalTitle' -Prompt '$prompt' -ProfileName 'promo-denon82' -Aspect '9:16' -Model 'nano2' -GateTimeoutSeconds 90"
$encoded = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($payload))
$terminalProc = Start-Process wt.exe -ArgumentList @(
  "new-tab", "--title", $terminalTitle,
  "powershell.exe", "-NoProfile", "-EncodedCommand", $encoded
) -PassThru
Start-Sleep -Seconds 2
```

Never reuse a failed or rehearsal directory. This terminal blocks at `start.signal`; no paid request has started yet.

- [ ] **Step 4: Start the live recorder with the fresh report**

```powershell
$recorderStdout = Join-Path $liveDir "recorder.stdout.log"
$recorderStderr = Join-Path $liveDir "recorder.stderr.log"
$line = Get-Content -LiteralPath $envFile | Where-Object { $_ -match '^OBS_WS_PASSWORD=' } | Select-Object -First 1
$env:OBS_WS_PASSWORD = ($line -split '=',2)[1].Trim().Trim('"').Trim("'")
$recorderProc = Start-Process pnpm.cmd -ArgumentList @(
  "tsx", "scripts/record-live-split.mts",
  "--mode", "live",
  "--profile", "promo-denon82",
  "--preflight-report", $freshPreflightReport,
  "--out", $liveDir,
  "--terminal-title", $terminalTitle,
  "--terminal-exe", "WindowsTerminal.exe",
  "--gflow-version", "0.43.0",
  "--max-ms", "300000"
) -WorkingDirectory (Get-Location) -WindowStyle Hidden `
  -RedirectStandardOutput $recorderStdout -RedirectStandardError $recorderStderr -PassThru
Remove-Item Env:OBS_WS_PASSWORD
$recorderProc | Select-Object Id,HasExited
```

This is the point at which the recorder starts OBS and releases `start.signal`. The exact live Flow HWND appears only after gflow begins; the recorder binds and pixel-validates it immediately, as documented in the constraint resolution.

- [ ] **Step 5: Poll detached logs and preserve failures**

Poll every 15–30 seconds. If live source validation fails, do not reuse the directory and do not call the take usable. Preserve recorder logs, screenshots, transcript, and any generated artifact for diagnosis.

- [ ] **Step 6: Verify same-run evidence and bind concrete artifact paths**

Require exit 0, exact version, `engine=playwright`, Chrome launch, prompt/menu logs, HTTP 200, generated path, live browser-bound assessment, and matching artifact hash in `capture-manifest.json`.

```powershell
$manifestPath = Join-Path $liveDir "capture-manifest.json"
$manifest = Get-Content -Raw $manifestPath | ConvertFrom-Json
if ($manifest.gflowExitCode -ne 0) { throw "gflow live run failed" }
if ($manifest.generatedArtifacts.Count -ne 1) { throw "expected exactly one generated artifact" }
if (-not $manifest.browserAssessment.visible) { throw "live browser frame validation failed" }
$successfulMaster = [string]$manifest.masterPath
$successfulImage = [string]$manifest.generatedArtifacts[0].path
Get-FileHash -Algorithm SHA256 $successfulMaster,$successfulImage
Get-Content -Raw (Join-Path $liveDir "terminal-transcript.txt")
```

Compare those hashes with `masterSha256` and `generatedArtifacts[0].sha256`. Confirm the browser and terminal have closed naturally before rendering.

- [ ] **Step 7: Replace only the tracked successful assets**

```powershell
Copy-Item -LiteralPath $successfulMaster `
  -Destination public\promo\v043-live\gflow-0.43.0-live-master.mp4
Copy-Item -LiteralPath $successfulImage `
  -Destination public\promo\v043-live\generated-hummingbird.jpg
```

Verify SHA-256 values before and after copy.

- [ ] **Step 8: Integrate the proof component into the 45-second promo**

Replace the direct full-frame `OffthreadVideo` in `LiveCaptureScene` with a 360-frame nested sequence:

```tsx
<Sequence durationInFrames={V043_PROOF_DURATION_FRAMES}>
  <V043LiveProofBench
    liveCapture={V043_ASSETS.liveCapture}
    sourceStartFrame={V043_LIVE_SOURCE_START_FRAME}
    playbackRate={V043_PROOF_PLAYBACK_RATE}
  />
</Sequence>
```

Move the artifact reveal into a second sequence beginning at frame 360 and lasting the remaining 300 frames. Remove the old overlay label because the proof component owns the dedicated provenance strip.

Add `V043_LIVE_SOURCE_START_FRAME` to `v043LaunchConfig.ts`. Start at `0`; after the isolated review below, retain `0` if the first frame is clean or replace it with the first exact clean frame number selected from the checkpoint stills. Test that the committed value is a non-negative integer.

- [ ] **Step 9: Render and review the isolated live proof**

```powershell
pnpm render:v043-proof --out out/v043-option-a-live-review `
  --capture promo/v043-live/gflow-0.43.0-live-master.mp4 `
  --source-start-frame 0
```

Inspect the MP4 and all four stills before rendering the full promo. If frame 0 contains setup noise, choose the first clean integer frame from the master, write that integer to `V043_LIVE_SOURCE_START_FRAME`, and rerun this exact command with the same integer.

- [ ] **Step 10: Commit live assets and integration**

```powershell
git add public/promo/v043-live/gflow-0.43.0-live-master.mp4 `
  public/promo/v043-live/generated-hummingbird.jpg `
  src/remotion/promo/V043LaunchPromo.tsx `
  src/remotion/promo/v043LaunchConfig.ts `
  tests/unit/v043-launch-promo.test.ts
git commit -m "feat: integrate approved v0.43 Option A live proof"
```

---

### Task 11: Render, verify, and package the complete promo

**Files:**
- Output: `out/gflow-v0.43.0/gflow-v0.43.0-social-9x16-live-proof.mp4`
- Output: `out/gflow-v0.43.0/poster.png`
- Output: `out/gflow-v0.43.0/contact-sheet.png`
- Output: `out/gflow-v0.43.0/README.md`

- [ ] **Step 1: Run all repository gates**

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm test:ci
pnpm test:render-smoke
```

Expected: every command passes; lint reports zero findings.

- [ ] **Step 2: Render the full promo as a detached process**

Use `Start-Process pnpm.cmd` with dedicated stdout/stderr logs and:

```text
exec remotion render src/remotion/index.ts GflowLaunchV043 out/gflow-v0.43.0/gflow-v0.43.0-social-9x16-live-proof.mp4 --codec h264 --crf 18
```

Poll the process and output size; do not run tests or another render concurrently.

- [ ] **Step 3: Probe the final media**

```powershell
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt `
  -show_entries format=duration,size -of json `
  out\gflow-v0.43.0\gflow-v0.43.0-social-9x16-live-proof.mp4
```

Expected: H.264, 1080×1920, 30/1 fps, yuv420p, about 45 seconds, non-zero size.

- [ ] **Step 4: Generate poster/contact sheet and inspect every beat**

Extract frames covering hook typing, landing/docs end, proof establish/manipulation/progress/resolve, artifact, release, and CTA. Require no white-bottom scroll, clipped Flow control, black source, warning/address noise, secret, or identity exposure.

- [ ] **Step 5: Write the review README**

`out/gflow-v0.43.0/README.md` must state:

```markdown
# gflow-cli v0.43.0 Promo Review

NOTHING POSTED — operator review required.

- Final video: `gflow-v0.43.0-social-9x16-live-proof.mp4`
- Format: 1080×1920, 30 fps, H.264, silent-first
- Proof: real installed gflow 0.43.0 terminal + same-run headed Flow capture + same-run artifact
- Editorial speed: 2.6×, labeled on screen
- Claims: MCP-native; persistent instructions; private incident diagnostics
- Disclosure: unofficial alpha; not affiliated with Google
- Publishing action: none; explicit approval is still required per lane
```

Append exact hashes, ffprobe JSON, source run directory, capture manifest path, and QC results.

---

### Task 12: Harden the runbook and agent-agnostic skills

**Working directory:** `C:\development\github\social-publisher\.worktrees\gflow-promo-production-design`

**Files:**
- Modify: `docs/runbooks/gflow-live-promo-capture.md`
- Modify: `skills/gflow-promo-production/SKILL.md`
- Modify: `skills/obs-terminal-capture/SKILL.md`
- Modify: `skills/obs-browser-capture/SKILL.md`
- Modify: `tests/test_gflow_promo_skill_contract.py`
- Modify: `tests/test_obs_capture_skills_contract.py`

- [ ] **Step 1: Add failing contract assertions for the new knowledge**

In `tests/test_obs_capture_skills_contract.py`, require these browser terms:

```py
for required in (
    "non-black",
    "near-uniform",
    "OBS_BOUNDS_SCALE_INNER",
    "no left/right crop",
    "capture-preflight.json",
):
    assert required in text
```

In `tests/test_gflow_promo_skill_contract.py`, require these runbook terms:

```py
for required in (
    "V043LiveProofBench",
    "capture-preflight.json",
    "Option A",
    "proof-only",
    "NOTHING POSTED",
):
    assert required in text
```

- [ ] **Step 2: Run the focused contracts and confirm failure**

```powershell
$env:PYTHONPATH = "src"
python -m pytest -q tests/test_gflow_promo_skill_contract.py tests/test_obs_capture_skills_contract.py
```

Expected: FAIL on the newly required phrases.

- [ ] **Step 3: Correct the runbook capture sequence**

Update `docs/runbooks/gflow-live-promo-capture.md` to:

- remove the obsolete “central privacy crop” instruction;
- require browser-only zero-credit rehearsal and `capture-preflight.json` within 15 minutes;
- require a second fresh zero-credit report immediately before the paid run if operator review made the rehearsal report stale;
- document 34/57/9 Option A bands, top-only 210px browser cleanup, no left/right crop, and `OBS_BOUNDS_SCALE_INNER`;
- explain that black or near-uniform screenshots fail before `start.signal`;
- include the exact `--profile` and `--preflight-report` live recorder flags;
- distinguish the browser-only preflight master from the real terminal-plus-browser rehearsal master used by `V043LiveProofBench`;
- render `V043LiveProofBench` first and stop for review before full assembly;
- preserve detached process/log polling guidance;
- end with `NOTHING POSTED — operator review required`.

- [ ] **Step 4: Harden the three production/capture skills**

Add concise reusable rules:

- `obs-browser-capture`: file size is not proof; validate pixels, preserve full horizontal source, use scale-inner, and crop only verified top chrome.
- `obs-terminal-capture`: rehearsal mode must show real installed version/command preview without invoking generation; terminal remains 34% and readable at delivery size.
- `gflow-promo-production`: isolate `V043LiveProofBench`, approve rehearsal, request one paid run, approve proof, then assemble the full promo.

- [ ] **Step 5: Run the hardening script with exact lessons**

```powershell
$env:PYTHONPATH = "src"
python scripts/harden_skills.py --skill obs-browser-capture --date 2026-07-24 `
  --lessons "An OBS recording can be a valid H.264 file yet contain only black frames; require a non-black, non-uniform source screenshot before paid work. Preserve the full horizontal Flow viewport with OBS_BOUNDS_SCALE_INNER and no left/right crop."
python scripts/harden_skills.py --skill gflow-promo-production --date 2026-07-24 `
  --lessons "Polish the live-proof segment as an isolated composition before rendering the full promo; approve the zero-credit rehearsal, then the same-run proof, then assemble."
```

Do not duplicate an identical dated lesson if the manual skill edit already added it; use the script for the final canonical entry once.

- [ ] **Step 6: Verify focused and full social-publisher gates**

```powershell
$env:PYTHONPATH = "src"
python -m pytest -q tests/test_gflow_promo_skill_contract.py tests/test_obs_capture_skills_contract.py
uv run --no-sync ruff check src tests
uv run --no-sync pyright src
uv run --no-sync pytest -q -m "not browser"
```

If the worktree virtual environment remains incomplete, run `uv sync --group dev` as a detached process with logs, then repeat the exact gates. Do not launch coverage, Sonar, and a media render concurrently.

- [ ] **Step 7: Run the required local Sonar gate**

```powershell
$sonarWsl = (wsl.exe wslpath -a "C:\development\github\shared-infra\sonarqube").Trim()
$projectWsl = (wsl.exe wslpath -a (Get-Location).Path).Trim()
bash -lc "bash '$sonarWsl/start.sh'"
$env:PYTHONPATH = "src"
uv run --no-sync pytest -q --cov=social_publisher --cov-report=xml
bash -lc "cd '$projectWsl' && SONAR_COVERAGE_CMD=true bash '$sonarWsl/sonar-gate.sh'"
```

The gate script loads `SONAR_TOKEN` from the shared gitignored `.env`, runs the dockerized scanner with `sonar.qualitygate.wait=true`, and exits non-zero on a red gate. Expected output contains `Quality Gate: PASSED`, with zero vulnerabilities and no new code smells. Run this only after OBS, Chrome, and Remotion have stopped so SonarQube's 2–4 GB Docker footprint does not overlap media work.

- [ ] **Step 8: Commit agent-agnostic knowledge**

```powershell
git add docs/runbooks/gflow-live-promo-capture.md `
  skills/gflow-promo-production/SKILL.md `
  skills/obs-terminal-capture/SKILL.md `
  skills/obs-browser-capture/SKILL.md `
  tests/test_gflow_promo_skill_contract.py `
  tests/test_obs_capture_skills_contract.py
git commit -m "docs(skills): harden gflow live promo capture workflow"
```

Do not stage the unrelated `.coverage.batch*` files.

---

## Final verification checklist

- [ ] `gflow-cli-remotion`: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm test:ci`, and `pnpm test:render-smoke` pass.
- [ ] Zero-credit OBS rehearsal includes a passing pixel assessment and non-black sampled video frames.
- [ ] The paid run was explicitly approved after rehearsal, and only one generation was attempted for the approved take.
- [ ] Option A proof stills show terminal + full Flow viewport + separate provenance strip throughout.
- [ ] Hook typing has constant cadence and the docs screenshot never exposes blank white bottom.
- [ ] Final MP4 is 1080×1920, 30 fps, H.264/yuv420p, approximately 45 seconds.
- [ ] Transcript, manifest, master, artifact, and final package hashes agree.
- [ ] `social-publisher` focused contracts, full non-browser suite, and Sonar quality gate pass.
- [ ] Review package says `NOTHING POSTED`; no queue, upload, schedule, approval, or publish action occurred.
