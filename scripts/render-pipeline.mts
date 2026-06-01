#!/usr/bin/env tsx
/**
 * Render all FullPipeline A/B variant compositions for a given run.
 *
 * Pre-requisite: the three speed-ramped OBS segments must be present in the
 * runDir. They are extracted automatically if missing (requires ffmpeg).
 *
 *   seg-act1-t2i.mp4   — browser capture for the t2i act   (12s / 360f)
 *   seg-act2-i2i.mp4   — browser capture for the i2i act   (12s / 360f)
 *   seg-act3-i2v.mp4   — browser capture for the i2v act   (12s / 360f)
 *
 * Usage:
 *   pnpm tsx scripts/render-pipeline.mts                        # all 4 variants
 *   pnpm tsx scripts/render-pipeline.mts --run-id 2026-05-31-spark-rec-001
 *   pnpm tsx scripts/render-pipeline.mts --hook linkedin        # one variant
 *   pnpm tsx scripts/render-pipeline.mts --still 30             # single PNG
 *   pnpm tsx scripts/render-pipeline.mts --still 390            # Act1 reveal
 *   pnpm tsx scripts/render-pipeline.mts --still 960            # Act2 reveal
 *   pnpm tsx scripts/render-pipeline.mts --still 1620           # Act3 video
 */

import { parseArgs } from "node:util";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { resolveOutRoot } from "../src/orchestrator/run-paths";
import { pipelineHooks } from "../types/pipeline-hooks";

const { values } = parseArgs({
  options: {
    "run-id": { type: "string" },
    hook: { type: "string" },   // render only this hook id
    still: { type: "string" },  // render a single PNG at this frame number
  },
});

const RUN_ID = values["run-id"] ?? "2026-05-31-spark-rec-001";
const runDir = resolveOutRoot(RUN_ID);
const outRoot = join(process.cwd(), "out", "promo", RUN_ID);
mkdirSync(outRoot, { recursive: true });

// ─── Artifact filenames for the spark-rec-001 run ────────────────────────────
const T2I_FILE = "act1-t2i.jpg";
const I2I_FILE = "act2-i2i-v2.jpg";
const I2V_FILE = "act3-i2v-v4.mp4";
const OBS_FILE = "master.mp4";

// ─── Segment extraction ───────────────────────────────────────────────────────
// Pre-ramp OBS recording slices with ffmpeg. Each segment is 360 frames (12s)
// at 30fps. Skipped if the output file already exists.
// NOTE: Timestamps here are for spark-rec-001. Adjust if re-running with a
// different master. Survey master.mp4 with ffmpeg thumbnails if unsure.
const SEGMENTS = [
  {
    out: "seg-act1-t2i.mp4",
    ss: 22,
    to: 44,
    setpts: "PTS*6/11", // 11/6x speed → 22s→12s
    label: "Act1 t2i (t=22-44s at 11/6x)",
  },
  {
    out: "seg-act2-i2i.mp4",
    ss: 70,
    to: 98,
    setpts: "PTS*3/7", // 7/3x speed → 28s→12s
    label: "Act2 i2i (t=70-98s at 7/3x)",
  },
  {
    out: "seg-act3-i2v.mp4",
    ss: 126,
    to: 156,
    setpts: "PTS*2/5", // 5/2x speed → 30s→12s
    label: "Act3 i2v (t=126-156s at 5/2x)",
  },
];

const masterPath = join(runDir, OBS_FILE);
const segsMissing = SEGMENTS.some((s) => !existsSync(join(runDir, s.out)));

if (segsMissing && !existsSync(masterPath)) {
  throw new Error(`OBS recording not found: ${masterPath}\nExtract segments manually or run OBS and save master.mp4 there.`);
}

if (segsMissing) {
  for (const seg of SEGMENTS) {
    const outPath = join(runDir, seg.out);
    if (existsSync(outPath)) {
      console.log(`  ✓ ${seg.out} (exists)`);
      continue;
    }
    console.log(`  → Extracting ${seg.label}...`);
    execSync(
      `ffmpeg -y -ss ${seg.ss} -to ${seg.to} -i "${masterPath}" ` +
        `-vf "setpts=${seg.setpts},fps=30" -an ` +
        `-c:v libx264 -preset fast -crf 18 "${outPath}"`,
      { stdio: "inherit" },
    );
    console.log(`  ✓ ${seg.out}`);
  }
} else {
  SEGMENTS.forEach((s) => console.log(`  ✓ ${s.out} (exists)`));
}

// ─── Bundle (once, shared across all variant renders) ────────────────────────
console.log("\nBundling...");
const bundled = await bundle({
  entryPoint: join(process.cwd(), "src/remotion/index.ts"),
  publicDir: runDir,
});

const inputProps = {
  runDir,
  t2iFile: T2I_FILE,
  i2iFile: I2I_FILE,
  i2vFile: I2V_FILE,
  hookId: "linkedin", // overridden per-variant below
};

// ─── Still mode: render a single frame from one variant ──────────────────────
if (values.still !== undefined) {
  const hookId = values.hook ?? "linkedin";
  const frame = parseInt(values.still);
  const props = { ...inputProps, hookId };
  const comp = await selectComposition({
    serveUrl: bundled,
    id: `FullPipeline-${hookId}`,
    inputProps: props,
  });
  const stillOut = join(outRoot, `pipeline-${hookId}-still-${frame}.png`);
  console.log(`\nRendering still at frame ${frame} (${hookId})...`);
  await renderStill({
    composition: comp,
    serveUrl: bundled,
    output: stillOut,
    frame,
    inputProps: props,
    chromiumOptions: { gl: "swiftshader" },
  });
  console.log(`✓ Saved: ${stillOut}`);
  process.exit(0);
}

// ─── Video mode: render each A/B variant ─────────────────────────────────────
const hooksToRender = values.hook
  ? pipelineHooks.filter((h) => h.id === values.hook)
  : pipelineHooks;

if (hooksToRender.length === 0) {
  throw new Error(`Unknown hook id: "${values.hook}". Valid: ${pipelineHooks.map((h) => h.id).join(", ")}`);
}

for (const hook of hooksToRender) {
  const props = { ...inputProps, hookId: hook.id };
  const comp = await selectComposition({
    serveUrl: bundled,
    id: `FullPipeline-${hook.id}`,
    inputProps: props,
  });

  const videoOut = join(outRoot, `pipeline-${hook.id}.mp4`);
  console.log(`\nRendering "${hook.id}" variant (~5-10 min)...`);
  await renderMedia({
    composition: comp,
    serveUrl: bundled,
    codec: "h264",
    outputLocation: videoOut,
    inputProps: props,
    enforceAudioTrack: true,
    chromiumOptions: { gl: "swiftshader" },
    timeoutInMilliseconds: 300_000,
    concurrency: 1,
    onProgress: ({ progress }) => {
      if (Math.round(progress * 100) % 5 === 0) {
        process.stdout.write(`\r  ${Math.round(progress * 100)}%`);
      }
    },
  });
  console.log(`\n✓ Saved: ${videoOut}`);
}

console.log(`\n🎬 All variants rendered → ${outRoot}`);
