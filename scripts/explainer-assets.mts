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
import { CUES, FPS, captions, beatStart } from "../src/remotion/explainer/timing";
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

const TITLES: Record<BeatId, string> = {
  goal: "What you actually want",
  before: "Before: a robot hand on a web page",
  dissect: "Learning Flow's own requests",
  now: "v0.108: a direct line",
  steady: "Less left to break",
  human: "A human in the loop",
  next: "What's next",
  close: "The browser is for humans",
};
const mmss = (f: number) => {
  const s = Math.floor(f / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const chapters = (Object.keys(TITLES) as BeatId[]).map((b, i) => ({
  time: i === 0 ? "0:00" : mmss(beatStart(b)),
  title: TITLES[b],
}));
writeFileSync(join(out, "chapters.json"), JSON.stringify(chapters, null, 2) + "\n");
writeFileSync(join(out, "chapters.js"), `window.CHAPTERS = ${JSON.stringify(chapters)};\n`);
console.log(chapters.map((c) => `${c.time} ${c.title}`).join("\n"));
