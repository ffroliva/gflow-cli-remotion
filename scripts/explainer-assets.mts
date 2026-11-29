#!/usr/bin/env tsx
/**
 * Write the DirectLineExplainer side files from the same cues the video uses:
 * an .srt captions file and the chapter list (for a video description).
 *
 * Usage: pnpm exec tsx scripts/explainer-assets.mts [--out out/v0108-direct-line]
 */

import { parseArgs } from "node:util";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CUES, FPS, TOTAL_FRAMES, captions, beatStart } from "../src/remotion/explainer/timing";
import type { BeatId } from "../src/remotion/explainer/script";

const { values } = parseArgs({
  options: { out: { type: "string", default: "out/v0108-direct-line" } },
});
const out = values.out!;
mkdirSync(out, { recursive: true });

const stamp = (frame: number) => {
  const ms = Math.round((frame / FPS) * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

const srt = captions(CUES, 66)
  .map((c, i) => `${i + 1}\n${stamp(c.from)} --> ${stamp(c.to)}\n${c.text}\n`)
  .join("\n");
writeFileSync(join(out, "DirectLineExplainer.srt"), srt);
// WebVTT for the HTML <track>: same cues, "." before the milliseconds
writeFileSync(
  join(out, "DirectLineExplainer.vtt"),
  "WEBVTT\n\n" + srt.replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g, "$1.$2"),
);

// YouTube ignores a chapter list unless every chapter is at least 10 s, so
// short beats share a chapter with their neighbour.
const CHAPTERS: [BeatId, string][] = [
  ["goal", "What you want, and the robot hand"],
  ["dissect", "v0.108: a direct line to Flow"],
  ["steady", "Less left to break"],
  ["human", "A human in the loop, and what's next"],
];
const mmss = (f: number) => {
  const s = Math.floor(f / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const chapters = CHAPTERS.map(([b, title], i) => ({
  time: i === 0 ? "0:00" : mmss(beatStart(b)),
  title,
}));
const ends = [...CHAPTERS.slice(1).map(([b]) => beatStart(b)), TOTAL_FRAMES];
CHAPTERS.forEach(([b], i) => {
  const len = (ends[i]! - (i === 0 ? 0 : beatStart(b))) / FPS;
  if (len < 10) throw new Error(`chapter "${b}" is ${len.toFixed(1)} s; YouTube needs 10 s`);
});
writeFileSync(join(out, "chapters.json"), JSON.stringify(chapters, null, 2) + "\n");
writeFileSync(join(out, "chapters.js"), `window.CHAPTERS = ${JSON.stringify(chapters)};\n`);
console.log(chapters.map((c) => `${c.time} ${c.title}`).join("\n"));
