# v0.115.0 announcement: claim manifest

Every narrated or on-screen claim, and the source that backs it. Sources are gflow-cli's
`CHANGELOG.md` § `[0.115.0]` and `docs/LIVE_VERIFICATION_v0.115.0.md`.

| Line | Claim | Source |
|---|---|---|
| a01 | v0.115.0 is released | the `v0.115.0` tag and its PyPI release |
| a02–a04 | `gflow serve` answers OpenAI-compatible clients: lists Flow image models (`GET /v1/models`) and edits an image from a reference (`POST /v1/images/edits`, the SDK's `images.edit`) | CHANGELOG Added, #1830; live: 3 passed, `/v1/models` returned the four models |
| a02 | Open WebUI and LibreChat list models before they generate | CHANGELOG Added (`GET /v1/models` entry names both) |
| a04, note | Flow image models only: `nano2`, `nano-pro`, `nano2-lite`, `image4`; on the user's own account and credits | CHANGELOG Added; AGENTS.md (all generations bill the user's account) |
| a06 | `gflow feedback` drafts a bug report from a local incident bundle and sends nothing; flag names, never values | CHANGELOG Added, #1803; live: 3 passed (CLI and MCP) |
| a07 | On flow.google.com, `data sync --names` reads project titles with a direct read and no browser; 2,198 projects listed in one run | CHANGELOG Added/Changed, #1799; live: 22 pages, 2,198 projects |
| a08 | Project and character names are validated before anything reaches Flow; a refusal is exit 2, `charged: no` | CHANGELOG Added, #1808; live: 4 passed |
| a09 | Two bugs resolved: `video extend` on flow.google.com saves the extension when Flow's finished reply names no video URL; commands that create or rename a project report the title Flow saved (`project_title_unconfirmed`) | CHANGELOG Fixed (#1804, #1820; the `video extend` entry) |
| note | A daily job opens one issue per new entry on Flow's changelog | CHANGELOG Added, #1800; live: dry run `entries: 46; new: 0` |
| note | `project create` can skip the browser, off by default, `GFLOW_CLI_WIRE_WRITES=1` | CHANGELOG Added, #1798 |

Not claimed: browserless generation (generation still mints a reCAPTCHA token in a browser);
inpainting (`mask` is refused); any model outside Flow's image models; media-name sync on
flow.google.com (not done yet, #1799).
