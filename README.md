# gflow-cli-remotion

> **Promo pipeline for [gflow-cli](https://github.com/ffroliva/gflow-cli).** Record a real `gflow` demo tour with OBS, then render A/B promo variants (16:9 master, 9:16 social, README GIF) with [Remotion](https://remotion.dev).

[![CI](https://github.com/ffroliva/gflow-cli-remotion/actions/workflows/ci.yml/badge.svg)](https://github.com/ffroliva/gflow-cli-remotion/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22-339933.svg)](https://nodejs.org)
[![Remotion](https://img.shields.io/badge/Remotion-4.x-0b84f3.svg)](https://remotion.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6.svg)](https://www.typescriptlang.org)
[![Code style: Prettier](https://img.shields.io/badge/code%20style-prettier-ff69b4.svg)](https://prettier.io)
[![Status: alpha](https://img.shields.io/badge/status-alpha-orange.svg)](#status)

> 🧪 **Alpha, local-first.** This is a personal content-production tool, not a hosted service. It drives [gflow-cli](https://github.com/ffroliva/gflow-cli) (itself an unofficial Google Flow CLI) and spends real Veo/Imagen credits when recording.

## What this is

A Node + Remotion pipeline that turns a live `gflow` session into shareable promo clips, in three stages:

1. **Record** — `record-promo` drives `gflow` through a 4-phase tour (text-to-image → batch → text-to-video → data) while OBS captures the screen. It writes a Zod-validated `run.json` manifest next to the `master.mp4`.
2. **Render** — `render-matrix` reads the manifest + master recording and fans out **N hooks × 3 formats** via Remotion compositions.
3. **Package** — `post-gif` turns the README loop into an optimized GIF (ffmpeg + gifski).

It never modifies the sibling `gflow-cli` library — it consumes `gflow`'s existing stdout event stream as a child process.

## How it works

```
record-promo.mts ──drives──> gflow (child process)   ┐
        │                                             │ OBS records the screen
        │  parses stdout JSONL (redacted)             │
        ▼                                             ▼
   run.json  ◄── Zod RunManifest ──┐            master.mp4
        │                          │
        ▼                          ▼
render-matrix.mts ──> Remotion ──> out/promo/<run-id>/
        │              PromoMaster (1920×1080)
        │              PromoSocial (1080×1920)  × N hooks
        │              ReadmeLoop  (1280×720)
        ▼
   post-gif.mts ──ffmpeg+gifski──> readme.gif
```

## Quick start

Full prerequisites and one-time setup (OBS, promo Chrome profile, the 5-layer verification ledger) are in **[docs/SETUP.md](docs/SETUP.md)**.

```bash
pnpm install

# Record a tour (OBS running, OBS_WS_PASSWORD exported, promo-* profile logged in)
pnpm record-promo --profile promo-XYZ --run-id 2026-05-28-001

# Render every hook × format
pnpm render-matrix --run-id 2026-05-28-001

# README loop → GIF
pnpm post-gif --run-id 2026-05-28-001
```

No credits handy? `pnpm record-promo --profile promo-test --dry-run` runs the whole orchestrator against fixture stubs.

Preview compositions locally: `pnpm remotion studio` (full playback) or `pnpm dev` (in-browser hook switcher; the `file://` master recording won't load in a browser).

## Explainer: DirectLineExplainer

A narrated explainer of gflow-cli v0.108.0 (Flow's own requests instead of the web page), drawn as one animated diagram. It is built from `src/remotion/explainer/` and comes in two compositions: `DirectLineExplainer` (1920×1080) and `DirectLineExplainerSocial` (1080×1920).

- The narration text is `src/remotion/explainer/script.ts`. `scripts/narrate-explainer.mts` voices each line with `gflow audio narrate` (Edge TTS, no Flow credits), normalizes it to −16 LUFS into `public/explainer/`, and records the measured lengths in `timing.json`. Every animation cue, caption and chapter is timed from those lengths.
- `scripts/explainer-assets.mts` writes the `.srt`/`.vtt` captions and the chapter list to `out/v0108-direct-line/`.
- Render with `pnpm exec remotion render src/remotion/index.ts DirectLineExplainer out/v0108-direct-line/DirectLineExplainer.mp4`.

## Avatar overlay: FlowAvatarTV

A broadcast-style overlay ("gflowTV") on a talking-avatar cut made with gflow-cli: a title over the silent opening, a live bug, camera labels, a name lower third, word-lit captions, a news ticker and an end card. The cut's own audio plays untouched, so the lip sync measured on the cut carries over. The full recipe, from character to overlay, is [gflow-cli's avatar video recipe](https://github.com/ffroliva/gflow-cli/blob/develop/docs/AVATAR_VIDEO_RECIPE.md).

1. Copy your assembled cut to `public/flow-avatar/cut.mp4` and its last frame to `public/flow-avatar/last.png` (`ffmpeg -sseof -0.1 -i public/flow-avatar/cut.mp4 -frames:v 1 public/flow-avatar/last.png`). Both are gitignored.
2. Edit `src/remotion/flow-avatar/timing.ts`: the cut length, the take boundaries, and one caption cue per spoken phrase. Time the cues from `ffmpeg -i cut.mp4 -af silencedetect=noise=-32dB:d=0.25 -f null -`.
3. Render with `pnpm exec remotion render src/remotion/index.ts FlowAvatarTV out/flow-avatar-tv.mp4 --crf=18`.
4. Put the cut's audio back on the render, so the sound is the measured original: `ffmpeg -i out/flow-avatar-tv.mp4 -i public/flow-avatar/cut.mp4 -map 0:v -map 1:a -c:v copy -af apad -c:a aac -shortest out/flow-avatar-tv-synced.mp4`. Remotion's own audio track measured 43 ms late on this composition.

## Outputs

| Stage | Location |
|-------|----------|
| recording | `~/gflow-output/promo/<run-id>/{run.json, master.mp4}` |
| renders | `./out/promo/<run-id>/{<hook>-master.mp4, <hook>-social.mp4, readme.mp4}` |
| GIF | `./out/promo/<run-id>/readme.gif` |

## Documentation

Start at **[docs/INDEX.md](docs/INDEX.md)** — it routes to everything:

| Doc | Purpose |
|-----|---------|
| [docs/SETUP.md](docs/SETUP.md) | Operator runbook + verification ledger |
| [AGENTS.md](AGENTS.md) | Universal entry point for AI coding agents |
| [CLAUDE.md](CLAUDE.md) | Claude Code session protocol |
| [design spec](docs/specs/2026-05-27-promo-pipeline-design.md) | Why the pipeline is shaped this way |
| [implementation plan](docs/superpowers/plans/2026-05-27-promo-pipeline.md) | Task-by-task build plan |

## Relationship to gflow-cli

This repo is a **consumer** of [gflow-cli](https://github.com/ffroliva/gflow-cli). It shells out to the installed `gflow` binary and parses its structlog output. By design it adds **nothing** to the gflow-cli repo — the contract between them is the JSON Schema in [`tests/fixtures/run-manifest.schema.json`](tests/fixtures/run-manifest.schema.json), validated by [`tests/contract`](tests/contract).

## Status

Alpha. The orchestrator, render matrix, and three compositions are built and tested (dry-run + headless render-smoke); visual polish and the first live recording are pending. Local-first by intent — there is no hosted service and no telemetry.

## Tech stack

Node 22+ · TypeScript · Remotion 4.x · React 19 · Zod · Vitest · obs-websocket-js · ffmpeg + gifski.

## License

[MIT](LICENSE) © Flavio Oliva
