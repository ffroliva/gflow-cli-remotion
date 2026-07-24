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
    Where-Object { $_.CommandLine -like "*profile_promo-profile*" } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Start-Sleep -Seconds 1

Write-Host "=== Step 1: Fresh zero-credit preflight (must be <15 min old at recorder start) ===" -ForegroundColor Cyan
$preflightRunId = "preflight-$RunId"
pnpm exec tsx scripts/record-idle.mts --profile promo-profile --record-seconds 6 --run-id $preflightRunId 2>&1 |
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
    "-ProfileName", "promo-profile",
    "-GateTimeoutSeconds", "180"
) -WorkingDirectory (Get-Location).Path -PassThru
Start-Sleep -Seconds 3
if ($termProc.HasExited) {
    throw "live terminal exited immediately (exit $($termProc.ExitCode)) — parameter binding failure"
}

Write-Host "=== Step 3: LIVE recorder (releases the command gate once recording is active) ===" -ForegroundColor Cyan
pnpm exec tsx scripts/record-live-split.mts `
    --mode live `
    --profile promo-profile `
    --out $outDir `
    --terminal-title GFLOW-V043-LIVE `
    --preflight-report $PreflightReport `
    --gflow-version 0.43.0 `
    --max-ms 420000 2>&1 |
    Tee-Object -FilePath (Join-Path $outDir "recorder.log")
if ($LASTEXITCODE -ne 0) { throw "live record-live-split failed (exit $LASTEXITCODE); see $outDir/recorder.log" }

Write-Host "=== Step 4: Browser-band flicker check ===" -ForegroundColor Cyan
# Interpretation matters: contiguous dark BLOCKS are legitimate (pre-launch,
# dark-theme empty pages, post-close tail). FLICKER = isolated dark frames
# interleaved with content — the BitBlt failure signature. Report the
# per-second distribution so the operator can tell the two apart.
$master = Get-ChildItem -LiteralPath $outDir -Filter "*live-master.mp4" | Select-Object -First 1 -ExpandProperty FullName
$darkSeconds = ffmpeg -v info -i $master -vf "crop=1080:1000:0:660,blackframe=amount=95:threshold=32" -f null - 2>&1 |
    Select-String -Pattern "t:([0-9.]+)" | ForEach-Object { [int][double]$_.Matches[0].Groups[1].Value }
$bySecond = $darkSeconds | Group-Object | Sort-Object { [int]$_.Name }
Write-Host "Dark browser-band frames by second (30 = fully dark second, expected at lead-in/tail):"
Write-Host (($bySecond | ForEach-Object { "$($_.Name)s:$($_.Count)" }) -join " ")
$flickery = ($bySecond | Where-Object { $_.Count -ge 3 -and $_.Count -le 27 }).Count
if ($flickery -gt 3) {
    Write-Warning "FLICKER SIGNATURE: $flickery seconds with PARTIAL dark frames (content/dark interleaving) — likely BitBlt fallback; check captureMethodBySource in capture-manifest.json."
}

Write-Host ""
Write-Host "=== LIVE TAKE COMPLETE ===" -ForegroundColor Green
Write-Host "Run directory: $outDir"
Get-ChildItem -LiteralPath $outDir | Format-Table Name, Length
