#!/usr/bin/env tsx
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    out: { type: "string" },
    capture: { type: "string", default: "promo/v043-live/gflow-0.43.0-live-master.mp4" },
    "source-start-frame": { type: "string", default: "0" },
    "playback-rate": { type: "string", default: "2.6" },
  },
});
if (!values.out) throw new Error("--out is required");
const sourceStartFrame = Number(values["source-start-frame"]);
if (!Number.isInteger(sourceStartFrame) || sourceStartFrame < 0) {
  throw new Error("--source-start-frame must be a non-negative integer");
}
const playbackRate = Number(values["playback-rate"]);
if (!Number.isFinite(playbackRate) || playbackRate < 1 || playbackRate > 4) {
  throw new Error("--playback-rate must be between 1 and 4");
}
const out = resolve(values.out);
mkdirSync(out, { recursive: true });

const publicDir = join(process.cwd(), "public/promo/v043-rehearsal");
mkdirSync(publicDir, { recursive: true });
const targetPublicMaster = join(publicDir, "live-master.mp4");
copyFileSync(resolve(values.capture), targetPublicMaster);

const propsPath = join(out, "props.json");
writeFileSync(
  propsPath,
  JSON.stringify({
    liveCapture: "promo/v043-rehearsal/live-master.mp4",
    sourceStartFrame,
    playbackRate,
  }, null, 2),
  "utf8"
);

function run(command: string, args: string[]): void {
  const result = spawnSync(command, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== null && result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} exited ${result.status}`);
  }
}

const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const ffmpeg = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";

run(pnpm, [
  "exec", "remotion", "render", "src/remotion/index.ts", "V043LiveProofBench",
  join(out, "proof-option-a.mp4"), "--props", propsPath, "--codec", "h264", "--crf", "18",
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
    join(out, `${name}.png`), "--frame", String(frame), "--props", propsPath,
  ]);
}
run(ffmpeg, [
  "-y",
  ...checkpoints.flatMap(([name]) => ["-i", join(out, `${name}.png`)]),
  "-filter_complex",
  "[0:v]scale=540:960[a];[1:v]scale=540:960[b];[2:v]scale=540:960[c];[3:v]scale=540:960[d];[a][b]hstack[top];[c][d]hstack[bottom];[top][bottom]vstack",
  join(out, "contact-sheet.png"),
]);

function toFileUrl(p: string): string {
  return `file:///${resolve(p).replace(/\\/g, "/")}`;
}

console.log("\n=======================================================");
console.log("PROOF BENCHMARK RENDER COMPLETE");
console.log(`Video:         ${toFileUrl(join(out, "proof-option-a.mp4"))}`);
console.log(`Contact Sheet: ${toFileUrl(join(out, "contact-sheet.png"))}`);
for (const [name] of checkpoints) {
  console.log(`Still (${name}): ${toFileUrl(join(out, `${name}.png`))}`);
}
console.log("=======================================================\n");
