#!/usr/bin/env tsx
/**
 * Narrate an announcement in gitdiagram's voice: Gemini 3.8 Flash TTS, voice Charon. The
 * script is read in one take, then split at its longest pauses into one audio file per line.
 *
 * gitdiagram reaches this model through OpenRouter; this calls Google AI Studio directly
 * (same model, same voice) and reads the plain script, without gitdiagram's style text.
 *
 * Each reply is loudness-normalized to -16 LUFS and measured with ffprobe; the lengths go
 * to the video's timing.json, which times every scene, caption and chapter.
 *
 * The key is GEMINI_API_KEY, from the environment or social-publisher/.env (GEMINI_ENV_FILE
 * overrides the path). It is sent in a header and never printed.
 *
 * Usage:
 *   pnpm exec tsx scripts/narrate-charon.mts --video v0115
 *   GEMINI_TTS_MODEL=gemini-3.1-flash-tts-preview pnpm exec tsx scripts/narrate-charon.mts --video v0115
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
// GEMINI_TTS_MODEL picks another Gemini TTS model, e.g. gemini-3.1-flash-tts-preview when the
// free tier's 10 requests a day for gemini-3.8-flash-tts are spent.
const MODEL = process.env.GEMINI_TTS_MODEL ?? "gemini-3.8-flash-tts";
const VOICE = "Charon";
// gitdiagram also sends a style (OpenRouter's speech_metadata). AI Studio has no style field
// for this model, and a style written into the prompt is read aloud (15 s takes of 2 s lines),
// so the voice reads the plain script; punctuation paces it.

const { values } = parseArgs({
  options: {
    video: { type: "string", default: "v0115" },
    out: { type: "string" },
    "skip-timing": { type: "boolean", default: false },
    fresh: { type: "boolean", default: false },
  },
});
const video = VIDEOS[values.video as keyof typeof VIDEOS];
if (!video) throw new Error(`--video must be one of ${Object.keys(VIDEOS).join(", ")}`);

const key = (() => {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const file = process.env.GEMINI_ENV_FILE ?? "C:/development/github/social-publisher/.env";
  const m = existsSync(file) ? /^GEMINI_API_KEY=(\S+)/m.exec(readFileSync(file, "utf8")) : null;
  if (!m) throw new Error(`GEMINI_API_KEY is not set and not found in ${file}`);
  return m[1]!.replace(/^["']|["']$/g, "");
})();

const run = (cmd: string, args: string[]): string => {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${cmd} failed (${r.status}): ${r.stderr || r.stdout}`);
  return r.stdout + r.stderr;
};
const seconds = (file: string) =>
  Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).trim());

const outDir = resolve(values.out ?? video.dir);
const skipTiming = values["skip-timing"] || outDir !== resolve(video.dir);
mkdirSync(outDir, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "charon-"));
const lines = video.lines;
const timing: Record<string, number> = {};

// The take is kept, so a re-split spends no quota; --fresh records a new one.
const takePath = resolve(`out/${values.video}-take-${MODEL}.wav`);
const chars = lines.reduce((n, l) => n + l.say.length, 0);

try {
  if (values.fresh || !existsSync(takePath)) {
    // One take of the whole script, as gitdiagram records it: one request, even energy.
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: lines.map((l) => l.say).join("\n\n") }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
        },
      }),
    });
    if (!res.ok) throw new Error(`Gemini: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    const data = (await res.json()).candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!data?.data) throw new Error("Gemini: no audio in the reply");
    const raw = join(work, "take.bin");
    writeFileSync(raw, Buffer.from(data.data, "base64"));
    // AI Studio answers audio/wav (or raw L16 PCM at 24 kHz, which ffmpeg needs told)
    const input = /wav/i.test(data.mimeType) ? ["-i", raw] : ["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", raw];
    mkdirSync(resolve("out"), { recursive: true });
    run("ffmpeg", ["-y", "-loglevel", "error", ...input, takePath]);
  }
  const take = takePath;
  const total = seconds(take);

  // Split at the pauses between lines: for each line's expected end (its share of the
  // script's characters), the nearby long pause, in order. Pauses inside a sentence are
  // shorter or far from any expected end, so they lose.
  const log = run("ffmpeg", ["-i", take, "-af", "silencedetect=noise=-40dB:d=0.2", "-f", "null", "-"]);
  const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const gaps = starts
    .map((s, i) => ({ mid: (s + (ends[i] ?? total)) / 2, len: (ends[i] ?? total) - s }))
    .filter((g) => g.mid > 0.3 && g.mid < total - 0.3); // not the take's own head or tail
  const n = lines.length - 1;
  if (gaps.length < n) throw new Error(`only ${gaps.length} pauses for ${lines.length} lines`);
  let acc = 0;
  const expected = lines.slice(0, n).map((l) => ((acc += l.say.length) / chars) * total);
  const score = (k: number, j: number) => gaps[j]!.len - 0.25 * Math.abs(gaps[j]!.mid - expected[k]!);
  // best[k][j]: the best total score with cut k at pause j (cuts strictly in order)
  const best = expected.map(() => gaps.map(() => -Infinity));
  const from = expected.map(() => gaps.map(() => -1));
  gaps.forEach((_, j) => (best[0]![j] = score(0, j)));
  for (let k = 1; k < n; k++)
    for (let j = k; j < gaps.length; j++)
      for (let i = k - 1; i < j; i++)
        if (best[k - 1]![i]! + score(k, j) > best[k]![j]!) {
          best[k]![j] = best[k - 1]![i]! + score(k, j);
          from[k]![j] = i;
        }
  let j = best[n - 1]!.indexOf(Math.max(...best[n - 1]!));
  const cuts: number[] = [];
  for (let k = n - 1; k >= 0; k--) {
    cuts.unshift(gaps[j]!.mid);
    j = from[k]![j]!;
  }
  const bounds = [0, ...cuts, total];

  // A wrong split shows as a segment far off its share of the script's characters.
  lines.forEach((line, i) => {
    const final = join(outDir, `${line.id}.mp3`);
    run("ffmpeg", [
      "-y", "-loglevel", "error", "-i", take, "-ss", String(bounds[i]), "-to", String(bounds[i + 1]),
      // trim the pause either side so each cue starts and ends on a word
      "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11",
      "-ar", "48000", "-b:a", "192k", final,
    ]);
    const s = seconds(final);
    const ratio = s / ((line.say.length / chars) * total);
    timing[line.id] = Math.round(s * 1000) / 1000;
    console.log(`${line.id} ${s.toFixed(2)}s  share ${ratio.toFixed(2)}`);
    if (!(ratio > 0.45 && ratio < 2.2)) throw new Error(`${line.id} looks mis-split (share ${ratio.toFixed(2)})`);
  });
  console.log(`take ${total.toFixed(2)}s (${MODEL})`);
} finally {
  rmSync(work, { recursive: true, force: true });
}

if (!skipTiming) {
  writeFileSync(
    resolve(video.timing),
    JSON.stringify({ voice: `${MODEL}/${VOICE}`, lines: timing }, null, 2) + "\n",
  );
}
