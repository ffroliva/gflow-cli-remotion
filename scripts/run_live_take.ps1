[CmdletBinding()]
param(
    [string]$RunId = ("v043-live-" + (Get-Date -Format "HHmmss"))
)

$ErrorActionPreference = "Stop"
$outDir = Join-Path "out" $RunId
New-Item -ItemType Directory -Path $outDir -Force | Out-Null

# Verify the exact installed release before spending a credit.
$version = (& gflow --version) -join " "
if ($version -notmatch "0\.43\.0") { throw "installed gflow is not 0.43.0: $version" }

# Kill ONLY Chrome processes on the promo profile (never by window title).
Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe'" |
    Where-Object { $_.CommandLine -like "*profile_promo-denon82*" } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Start-Sleep -Seconds 1

Write-Host "=== Step 1: Fresh zero-credit preflight (must be <15 min old at recorder start) ===" -ForegroundColor Cyan
$preflightRunId = "preflight-$RunId"
pnpm exec tsx scripts/record-idle.mts --profile promo-denon82 --record-seconds 6 --run-id $preflightRunId 2>&1 |
    Tee-Object -FilePath (Join-Path $outDir "preflight.log")
if ($LASTEXITCODE -ne 0) { throw "record-idle preflight failed (exit $LASTEXITCODE)" }
$PreflightReport = Join-Path $env:USERPROFILE "gflow-output/promo/$preflightRunId/capture-preflight.json"
if (-not (Test-Path -LiteralPath $PreflightReport)) { throw "preflight report not found: $PreflightReport" }

Write-Host "=== Step 2: Launching LIVE gated terminal (waits for start.signal) ===" -ForegroundColor Cyan
$termProc = Start-Process powershell.exe -ArgumentList @(
    "-NoProfile", "-ExecutionPolicy", "Bypass",
    "-File", "scripts/run-gflow-live.ps1",
    "-CaptureDir", $outDir,
    "-TerminalTitle", "GFLOW-V043-LIVE",
    "-Prompt", '"a hyperrealistic hummingbird with iridescent green feathers"',
    "-ProfileName", "promo-denon82",
    "-GateTimeoutSeconds", "180"
) -WorkingDirectory (Get-Location).Path -PassThru
Start-Sleep -Seconds 3
if ($termProc.HasExited) {
    throw "live terminal exited immediately (exit $($termProc.ExitCode)) — parameter binding failure"
}

Write-Host "=== Step 3: LIVE recorder (releases the command gate once recording is active) ===" -ForegroundColor Cyan
pnpm exec tsx scripts/record-live-split.mts `
    --mode live `
    --profile promo-denon82 `
    --out $outDir `
    --terminal-title GFLOW-V043-LIVE `
    --preflight-report $PreflightReport `
    --gflow-version 0.43.0 `
    --max-ms 420000 2>&1 |
    Tee-Object -FilePath (Join-Path $outDir "recorder.log")
if ($LASTEXITCODE -ne 0) { throw "live record-live-split failed (exit $LASTEXITCODE); see $outDir/recorder.log" }

Write-Host "=== Step 4: Browser-band flicker check (dark frames must be ~0) ===" -ForegroundColor Cyan
$master = Get-ChildItem -LiteralPath $outDir -Filter "*live-master.mp4" | Select-Object -First 1 -ExpandProperty FullName
$dark = (ffmpeg -v info -i $master -vf "crop=1080:1000:0:660,blackframe=amount=95:threshold=32" -f null - 2>&1 |
    Select-String "blackframe").Count
Write-Host "Dark browser-band frames: $dark"
if ($dark -gt 15) {
    Write-Warning "FLICKER DETECTED ($dark dark frames) — capture likely fell back to BitBlt; review recorder.log before using this take."
}

Write-Host ""
Write-Host "=== LIVE TAKE COMPLETE ===" -ForegroundColor Green
Write-Host "Run directory: $outDir"
Get-ChildItem -LiteralPath $outDir | Format-Table Name, Length
