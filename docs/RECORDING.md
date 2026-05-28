# Capturing the promo master (terminal + browser generation)

How to capture the real footage that the Remotion compositions composite into
the promo. Findings verified 2026-05-28 against gflow-cli v0.9.1 on this
Windows host.

## The two browsers (don't confuse them)

| Role | Browser | Headed? | Touches Google? |
|------|---------|---------|-----------------|
| **Rendering the promo** (`render-matrix`) | Remotion's bundled Chromium | Headless — correct | No |
| **Generating the content** (`gflow image/video`) | gflow's `ui_automation` Chrome | **Headed / visible** | Yes — real Flow, spends credits |

`gflow`'s working generation path is `ui_automation`, which launches Chrome with
`headless=False` (`src/gflow_cli/api/transports/ui_automation.py`). **The Chrome
window is visible while it generates — so it can be screen-recorded.** (The
experimental HTTP transports run headless but currently 401 on the
`aisandbox-pa` generation endpoint; do not rely on them.)

## Auth (already working here)

gflow piggybacks on a real browser session. Existing live sessions on this host:
`my-profile` (default), `ffroliva`, `default` — verify with:

```bash
gflow auth status --profile my-profile   # cookies_present: True
```

To create/refresh a session, the documented bypass for Google's
"browser may not be secure" (G12) block is **Passive Capture**:

```bash
gflow auth login --browser chrome --profile <name>
```

`--browser chrome` launches your *real* installed Chrome with no automation
flags (no `navigator.webdriver`), you log in manually, and gflow extracts the
session. `auto`/`internal` use Playwright's Chromium, which Google rejects.

> The login itself is interactive — run it yourself (e.g. `! gflow auth login
> --browser chrome --profile promo-x`) so you can complete the Google sign-in.

## Capturing the screen

### OBS via `record-promo` (the capture method)

`scripts/record-promo.mts` drives OBS over its websocket: it builds a clean
capture scene, starts recording, spawns the gflow generation phases, stops, and
writes a Zod `run.json` beside `master.mp4`.

**Why OBS, not a desktop grab.** OBS captures a single *window* — only the Flow
Chrome window's pixels, even when it is occluded or unfocused. The rest of the
desktop, the taskbar, and any other windows you have open never enter the frame.
`prepareBrowserScene` (in `src/orchestrator/obs.ts`) sets this up automatically
on every run:

- creates/selects a `promo-browser` scene with one `window_capture` source using
  **Windows Graphics Capture** (the method that captures GPU-accelerated Chrome;
  BitBlt renders Chrome black);
- **resolves the live Flow window at record time** — matches `chrome.exe` plus a
  title containing `Flow` (see `src/orchestrator/window-match.ts`). A browser
  title drifts as the page changes, so a frozen window string goes stale and OBS
  records black; resolving live avoids that;
- sets the master canvas to 1920×1080 and fits the window into it;
- optional crop to strip the browser chrome / the "unsupported flag" banner.

If no matching window is open, `record-promo` aborts rather than capture the
wrong window.

**Operator prerequisites:**
1. OBS running with **obs-websocket enabled** (Tools → WebSocket Server Settings;
   default port 4455). One-time details in [SETUP.md](SETUP.md).
2. Export the websocket password, ensure a live gflow session + the Flow Chrome
   window is open, then record:

```bash
export OBS_WS_PASSWORD='<your obs websocket password>'
pnpm record-promo --profile promo-<name> --run-id $(date +%Y-%m-%d)-001
```

### Deprecated: full-desktop `ffmpeg gdigrab` — DO NOT USE

An earlier approach recorded the whole desktop with
`ffmpeg -f gdigrab -i desktop`. **This is what produced the polluted masters**
(confirmed by frame inspection 2026-05-28): grabbing every pixel on screen
captured concurrent dev work, the Windows taskbar, the browser chrome, and the
OS locale — not a usable promo asset. Use the OBS window-capture path above.
(A `gdigrab` of a *single* window via `-i title=<window>` avoids the desktop
leak but is still fragile — title drift, no occlusion handling, manual stop —
versus OBS window-capture.)

## Database isolation (avoids the exit-16 schema-drift trap)

**Problem.** gflow opens its SQLite catalog and applies pending migrations
*before* any Flow call. If the catalog DB was written by a **newer** gflow
(e.g. an under-development branch at schema 2) than the `gflow` binary on PATH
(e.g. released v0.9.1 at schema 1), the older binary refuses to touch it and
exits **16** with `DataMigrationError: database schema N is newer than
installed schema M`. No credits are spent — but it kills a recording before it
starts. (Full mechanics: gflow-cli `docs/DATA_LAYER.md`; reaction guide:
gflow-cli `docs/KNOWN_ISSUES.md`.)

**Alternatives considered.**
1. *Upgrade gflow* so the binary matches the DB schema — fixes it until the
   next drift; relies on the operator keeping versions in sync.
2. *Preflight version/schema check* in `record-promo` — fails fast with a clear
   message but still requires a fix before recording.
3. *Separate per-run DB* — the promo never touches the main catalog. **Chosen.**

**What we do.** `record-promo` injects `GFLOW_CLI_DB_PATH=<run-dir>/catalog.db`
into the gflow child process. A fresh per-run DB always matches whatever gflow
binary runs, so drift can never fail a recording, and the operator's real
catalog is never polluted by throwaway promo generations. `scrubEnv` strips any
inherited `GFLOW_CLI_DB_PATH` first, so this is deterministic regardless of the
operator's environment.

> If you run gflow manually for a capture (outside `record-promo`), pass the
> same override yourself:
> `GFLOW_CLI_DB_PATH=<somewhere>/promo.db gflow image t2i "…" --profile <p>`.

## The terminal half is rendered, not screen-grabbed

The terminal portion of the promo is produced by the **`Terminal` Remotion
composition** (`src/remotion/promo/Terminal.tsx`), driven by real captured gflow
output in `types/terminal-session.ts`. This is sharper, branded, and PII-free
versus a raw desktop grab. Capture fresh output with `gflow --help`,
`gflow image t2i --help`, `gflow data list images`, etc., redact
profiles/paths, and update the session file.

## Assembling the promo

1. **Browser footage** → screen-record a real `gflow` generation (above) → this
   becomes the `master.mp4` in the run dir.
2. **Terminal footage** → render the `Terminal` composition.
3. **Compose** → `render-matrix` layers hooks/branding over the master;
   `post-gif` makes the README GIF.

Output paths and the verification ledger are in [SETUP.md](SETUP.md).
