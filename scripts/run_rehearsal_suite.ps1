[CmdletBinding()]
param(
    [string]$RunId = ("v043-rehearsal-a-" + (Get-Date -Format "HHmmss")),
    [switch]$SkipPreflight,
    [string]$PreflightReport = ""
)

$ErrorActionPreference = "Stop"
$outDir = Join-Path "out" $RunId
New-Item -ItemType Directory -Path $outDir -Force | Out-Null

# Self-healing: kill ONLY Chrome processes running on the promo profile.
# Never match by window title — the operator's personal Chrome may have a
# tab whose title contains "Flow" and must not be touched.
Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe'" |
    Where-Object { $_.CommandLine -like "*profile_promo-denon82*" } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Start-Sleep -Seconds 1

if (-not $SkipPreflight) {
    Write-Host "=== Step 1: Real zero-credit OBS preflight (record-idle) ===" -ForegroundColor Cyan
    $preflightRunId = "preflight-$RunId"
    pnpm exec tsx scripts/record-idle.mts --profile promo-denon82 --record-seconds 8 --run-id $preflightRunId 2>&1 |
        Tee-Object -FilePath (Join-Path $outDir "preflight.log")
    if ($LASTEXITCODE -ne 0) { throw "record-idle preflight failed (exit $LASTEXITCODE)" }
    $PreflightReport = Join-Path $env:USERPROFILE "gflow-output/promo/$preflightRunId/capture-preflight.json"
}
if (-not (Test-Path -LiteralPath $PreflightReport)) {
    throw "preflight report not found: $PreflightReport"
}

Write-Host "=== Step 2: Launching Rehearsal Terminal Window ===" -ForegroundColor Cyan
# No -RedirectStandardOutput here: under powershell.exe -File, redirecting
# stdout swallows Write-Host as well, so NOTHING paints in the visible
# window and OBS records a blank terminal. Start-Transcript inside
# run-gflow-live.ps1 already persists the text evidence.
$termProc = Start-Process powershell.exe -ArgumentList @(
    "-NoProfile", "-ExecutionPolicy", "Bypass",
    "-File", "scripts/run-gflow-live.ps1",
    "-CaptureDir", $outDir,
    "-TerminalTitle", "GFLOW-V043-REHEARSAL",
    # Start-Process joins ArgumentList with spaces UNQUOTED — a multi-word
    # prompt must carry its own quotes or it shatters into positional args
    # and the runner dies at parameter binding (window flashes and closes).
    "-Prompt", '"a hyperrealistic hummingbird with iridescent green feathers"',
    "-ProfileName", "promo-denon82",
    "-Rehearsal",
    "-RehearsalHoldSeconds", "120"
) -WorkingDirectory (Get-Location).Path -PassThru

Start-Sleep -Seconds 3
if ($termProc.HasExited) {
    throw "rehearsal terminal exited immediately (exit $($termProc.ExitCode)) — check run-gflow-live.ps1 parameter binding"
}

Write-Host "=== Step 3: Launching Flow Browser Window ===" -ForegroundColor Cyan
$flowStdout = Join-Path $outDir "flow_idle.stdout.log"
$flowStderr = Join-Path $outDir "flow_idle.stderr.log"
$flowProc = Start-Process powershell.exe -ArgumentList @(
    "-NoProfile", "-ExecutionPolicy", "Bypass",
    "-Command", "uv run --with playwright python scripts/capture/flow_idle.py --profile promo-denon82 --seconds 120"
) -WorkingDirectory (Get-Location).Path -RedirectStandardOutput $flowStdout -RedirectStandardError $flowStderr -PassThru

Write-Host "Waiting 20s for windows and Chrome network idle to stabilize..." -ForegroundColor Yellow
Start-Sleep -Seconds 20

Write-Host "=== Step 4: Driving OBS Option A Rehearsal Recorder ===" -ForegroundColor Cyan
pnpm exec tsx scripts/record-live-split.mts `
    --mode rehearsal `
    --profile promo-denon82 `
    --out $outDir `
    --terminal-title GFLOW-V043-REHEARSAL `
    --preflight-report $PreflightReport `
    --record-seconds 14 2>&1 |
    Tee-Object -FilePath (Join-Path $outDir "recorder.log")
if ($LASTEXITCODE -ne 0) { throw "record-live-split failed (exit $LASTEXITCODE); see $outDir/recorder.log" }

$masterMp4 = Join-Path $outDir "gflow-unknown-live-master.mp4"
if (-not (Test-Path -LiteralPath $masterMp4)) {
    $masterMp4 = Get-ChildItem -LiteralPath $outDir -Filter "*.mp4" | Select-Object -First 1 -ExpandProperty FullName
}

Write-Host "=== Step 5: Rendering V043 Proof Benchmark & Stills ===" -ForegroundColor Cyan
$reviewDir = Join-Path (Get-Location).Path "out/v043-option-a-review"
pnpm render:v043-proof --out $reviewDir --capture $masterMp4
if ($LASTEXITCODE -ne 0) { throw "render:v043-proof failed (exit $LASTEXITCODE)" }

function Format-FileUrl($p) {
    return "file:///" + (Resolve-Path $p).Path.Replace("\", "/")
}

Write-Host ""
Write-Host "=== REHEARSAL SUITE COMPLETE ===" -ForegroundColor Green
Write-Host "Proof Video:         $(Format-FileUrl (Join-Path $reviewDir 'proof-option-a.mp4'))" -ForegroundColor Yellow
Write-Host "Contact Sheet:       $(Format-FileUrl (Join-Path $reviewDir 'contact-sheet.png'))" -ForegroundColor Yellow
Write-Host "Review Directory:    $(Format-FileUrl $reviewDir)" -ForegroundColor Yellow
Write-Host ""
