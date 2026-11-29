#!/usr/bin/env tsx
/**
 * Narrate the DirectLineExplainer script, one audio file per line.
 *
 * Each line is synthesized with `gflow audio narrate` (Edge TTS, no Flow
 * credits), loudness-normalized to -16 LUFS, and measured with ffprobe. The
 * measured lengths are written to src/remotion/explainer/timing.json, which
 * times every scene, caption and chapter.
 *
 * Set GFLOW_CMD to run another gflow, e.g. "uvx --from gflow-cli[tts]==0.108.0 gflow".
 * It is split on whitespace, so its executable path must not contain spaces.
 * A custom --out implies --skip-timing: timing.json describes public/explainer only.
 *
 * Usage:
 *   pnpm exec tsx scripts/narrate-explainer.mts
 *   pnpm exec tsx scripts/narrate-explainer.mts --voice en-US-AvaNeural --only l01 --out out/voices/ava --skip-timing
 */

import { parseArgs } from "node:util";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { LINES } from "../src/remotion/explainer/script";

const { values } = parseArgs({
  options: {
    voice: { type: "string", default: "en-US-AndrewNeural" },
    rate: { type: "string", default: "+0%" },
    out: { type: "string", default: "public/explainer" },
    only: { type: "string" },
    "skip-timing": { type: "boolean", default: false },
  },
});

const run = (cmd: string, args: string[]): string => {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.error) throw r.error; // e.g. ENOENT: the tool is not installed
  if (r.status !== 0) {
    throw new Error(`${cmd} failed (${r.status}): ${r.stderr || r.stdout}`);
  }
  return r.stdout;
};

const outDir = resolve(values.out!);
const skipTiming = values["skip-timing"] || outDir !== resolve("public/explainer");
mkdirSync(outDir, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "narrate-"));
const timingPath = resolve("src/remotion/explainer/timing.json");
const timing: Record<string, number> =
  existsSync(timingPath) && !skipTiming
    ? JSON.parse(readFileSync(timingPath, "utf8")).lines
    : {};

const only = values.only?.split(",");
const [bin, ...pre] = (process.env.GFLOW_CMD ?? "gflow").trim().split(/\s+/);
try {
  for (const line of LINES) {
    if (only && !only.includes(line.id)) continue;
    const raw = join(work, `${line.id}.mp3`);
    const final = join(outDir, `${line.id}.mp3`);
    run(bin!, [
      ...pre,
      "audio", "narrate", line.say,
      "--out-file", raw,
      "--provider", "edge",
      "--voice", values.voice!,
      "--rate", values.rate!,
    ]);
    run("ffmpeg", [
      "-y", "-loglevel", "error", "-i", raw,
      "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-b:a", "192k", final,
    ]);
    const seconds = Number(
      run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", final]).trim(),
    );
    if (!Number.isFinite(seconds)) throw new Error(`ffprobe gave no duration for ${final}`);
    timing[line.id] = Math.round(seconds * 1000) / 1000;
    console.log(`${line.id} ${seconds.toFixed(2)}s`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

if (!skipTiming) {
  writeFileSync(
    timingPath,
    JSON.stringify({ voice: values.voice, lines: timing }, null, 2) + "\n",
  );
}
