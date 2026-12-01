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

## Announcement: V0111Announcement

A narrated, about one-minute announcement of gflow-cli v0.111.0: a title card, three diagram beats drawn with the explainer kit (the problem, the agent workflow, the four highlights), and an end card. It comes in two compositions: `V0111Announcement` (1920×1080) and `V0111AnnouncementVertical` (1080×1920), with captions burned in. The diagrams illustrate the workflow; they are not a recording of a run.

- The narration text is `src/remotion/v0111/script.ts`. Voice it with `pnpm exec tsx scripts/narrate-explainer.mts --video v0111` (Edge TTS through `gflow audio narrate`, which needs the `gflow-cli[tts]` extra; no Flow credits). It writes `public/v0111/*.mp3` and `src/remotion/v0111/timing.json`.
- The title and end cards are [huashu-motion](https://github.com/alchaincyf/huashu-motion) films. Their sources are `motion/v0111/{title,end}.html`; `pnpm exec tsx scripts/v0111-cards.mts` renders them at both sizes, timed to the narration, into `public/v0111/`. Re-run it after re-voicing.
- Render with `pnpm exec remotion render src/remotion/index.ts V0111Announcement out/v0111/V0111Announcement.mp4` (and `V0111AnnouncementVertical`).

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
