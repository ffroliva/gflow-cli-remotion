#!/usr/bin/env tsx
/**
 * Write a narrated video's side files from the same cues the video uses:
 * an .srt and a .vtt captions file and the chapter list (for a video description).
 *
 * Usage: pnpm exec tsx scripts/explainer-assets.mts [--video v0108|v0111] [--out DIR]
 */

import { parseArgs } from "node:util";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as v0108 from "../src/remotion/explainer/timing";
import * as v0111 from "../src/remotion/v0111/timing";
import * as v0115 from "../src/remotion/v0115/timing";

// YouTube ignores a chapter list unless every chapter is at least 10 s, so
// short beats share a chapter with their neighbour.
const VIDEOS = {
  v0108: {
    name: "DirectLineExplainer",
    out: "out/v0108-direct-line",
    timing: v0108,
    chapters: [
      ["goal", "What you want, and the robot hand"],
      ["dissect", "v0.108: a direct line to Flow"],
      ["steady", "Less left to break"],
      ["human", "A human in the loop, and what's next"],
    ],
  },
  v0111: {
    name: "V0111Announcement",
    out: "out/v0111",
    timing: v0111,
    chapters: [
      ["title", "Making a movie in Google Flow by hand"],
      ["better", "Hand the job to your AI agent"],
      ["new", "What's new in gflow-cli v0.111"],
    ],
  },
  // Its "better" and "cta" beats run under 10 s, so chapters start at lines.
  v0115: {
    name: "V0115Announcement",
    out: "out/v0115",
    timing: v0115,
    chapters: [
      ["title", "Your tools expect an OpenAI endpoint"],
      ["a03", "gflow serve answers like OpenAI; gflow feedback drafts bug reports"],
      ["a07", "Project titles without a browser; names checked early"],
      ["a09", "Two bug fixes; how to upgrade"],
    ],
  },
} as const;

const { values } = parseArgs({
  options: { video: { type: "string", default: "v0108" }, out: { type: "string" } },
});
const video = VIDEOS[values.video as keyof typeof VIDEOS];
if (!video) throw new Error(`--video must be one of ${Object.keys(VIDEOS).join(", ")}`);
const { CUES, FPS, TOTAL_FRAMES, captions, beatStart } = video.timing;
// A chapter key names a beat, or a line id when a beat is too short to stand alone.
const start = (key: string): number => {
  if (CUES.some((c) => c.beat === key)) return (beatStart as (beat: string) => number)(key);
  const line = CUES.find((c) => c.id === key);
  if (!line) throw new Error(`chapter key "${key}" is neither a beat nor a line`);
  return line.from;
};
const out = values.out ?? video.out;
mkdirSync(out, { recursive: true });

const stamp = (frame: number) => {
  const ms = Math.round((frame / FPS) * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

const srt = captions(CUES, 66)
  .map((c, i) => `${i + 1}\n${stamp(c.from)} --> ${stamp(c.to)}\n${c.text}\n`)
  .join("\n");
writeFileSync(join(out, `${video.name}.srt`), srt);
// WebVTT for the HTML <track>: same cues, "." before the milliseconds
writeFileSync(
  join(out, `${video.name}.vtt`),
  "WEBVTT\n\n" + srt.replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g, "$1.$2"),
);

const mmss = (f: number) => {
  const s = Math.floor(f / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const chapters = video.chapters.map(([b, title], i) => ({
  time: i === 0 ? "0:00" : mmss(start(b)),
  title,
}));
const ends = [...video.chapters.slice(1).map(([b]) => start(b)), TOTAL_FRAMES];
video.chapters.forEach(([b], i) => {
  const len = (ends[i]! - (i === 0 ? 0 : start(b))) / FPS;
  if (len < 10) throw new Error(`chapter "${b}" is ${len.toFixed(1)} s; YouTube needs 10 s`);
});
writeFileSync(join(out, "chapters.json"), JSON.stringify(chapters, null, 2) + "\n");
writeFileSync(join(out, "chapters.js"), `window.CHAPTERS = ${JSON.stringify(chapters)};\n`);
console.log(chapters.map((c) => `${c.time} ${c.title}`).join("\n"));
