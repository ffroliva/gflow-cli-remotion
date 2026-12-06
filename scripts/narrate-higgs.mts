#!/usr/bin/env tsx
/**
 * Narrate an announcement with Higgs TTS 3.1 (Boson AI), one audio file per line.
 *
 * Each line is sent as `direct + say`: `direct` holds the line's delivery tags
 * (`<|emotion:…|>`, `<|prosody:…|>`), `say` may hold positional tags such as a pause.
 * The reply is loudness-normalized to -16 LUFS and measured with ffprobe; the measured
 * lengths go to the video's timing.json, which times every scene, caption and chapter.
 *
 * The key is BOSON_API_KEY, read from the environment or from bfl-cli/.env (BOSON_ENV_FILE
 * overrides the path). It is never printed. Cost: $0.014 per 1K input characters, tags free.
 *
 * A custom --out implies --skip-timing (an audition writes beside the video, not into it).
 *
 * Usage:
 *   pnpm exec tsx scripts/narrate-higgs.mts --video v0115 --voice adam
 *   pnpm exec tsx scripts/narrate-higgs.mts --video v0115 --voice murdock --only a01,a07 --out out/voices/murdock
 *   pnpm exec tsx scripts/narrate-higgs.mts --video v0115 --voice adam --pace speed_fast
 */

import { parseArgs } from "node:util";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { LINES as V0115 } from "../src/remotion/v0115/script";

const VIDEOS = {
  v0115: { lines: V0115, dir: "public/v0115", timing: "src/remotion/v0115/timing.json" },
};

const { values } = parseArgs({
  options: {
    video: { type: "string", default: "v0115" },
    voice: { type: "string", default: "adam" },
    pace: { type: "string" }, // a prosody tag added to every line, e.g. speed_fast
    out: { type: "string" },
    only: { type: "string" },
    "skip-timing": { type: "boolean", default: false },
  },
});
const video = VIDEOS[values.video as keyof typeof VIDEOS];
if (!video) throw new Error(`--video must be one of ${Object.keys(VIDEOS).join(", ")}`);

const key = (() => {
  if (process.env.BOSON_API_KEY) return process.env.BOSON_API_KEY.trim();
  const file = process.env.BOSON_ENV_FILE ?? "C:/development/github/bfl-cli/.env";
  const m = existsSync(file) ? /^BOSON_API_KEY=(\S+)/m.exec(readFileSync(file, "utf8")) : null;
  if (!m) throw new Error(`BOSON_API_KEY is not set and not found in ${file}`);
  return m[1]!.replace(/^["']|["']$/g, "");
})();

const run = (cmd: string, args: string[]): string => {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${cmd} failed (${r.status}): ${r.stderr || r.stdout}`);
  return r.stdout;
};

const outDir = resolve(values.out ?? video.dir);
const skipTiming = values["skip-timing"] || outDir !== resolve(video.dir);
mkdirSync(outDir, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "higgs-"));
const timingPath = resolve(video.timing);
const timing: Record<string, number> =
  existsSync(timingPath) && !skipTiming ? JSON.parse(readFileSync(timingPath, "utf8")).lines : {};

const pace = values.pace ? `<|prosody:${values.pace}|>` : "";
const only = values.only?.split(",");
let chars = 0;
try {
  for (const line of video.lines) {
    if (only && !only.includes(line.id)) continue;
    const input = (line.direct ?? "") + pace + line.say;
    const res = await fetch("https://api.boson.ai/v1/audio/speech", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "higgs-tts-3.1", input, voice: values.voice, response_format: "wav" }),
    });
    if (!res.ok) throw new Error(`Higgs ${line.id}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    const raw = join(work, `${line.id}.wav`);
    writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
    chars += line.say.replace(/<\|[^|]*\|>/g, "").length;
    const final = join(outDir, `${line.id}.mp3`);
    run("ffmpeg", [
      "-y", "-loglevel", "error", "-i", raw,
      // trim leading silence so the cue starts on the first word
      "-af", "silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-16:TP=-1.5:LRA=11",
      "-ar", "48000", "-b:a", "192k", final,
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
console.log(`characters billed ~${chars}, ~$${((chars * 0.014) / 1000).toFixed(4)}`);

if (!skipTiming) {
  writeFileSync(
    timingPath,
    JSON.stringify({ voice: `higgs-tts-3.1/${values.voice}${pace}`, lines: timing }, null, 2) + "\n",
  );
}
