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
