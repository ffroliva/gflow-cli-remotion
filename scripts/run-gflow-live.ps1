[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$CaptureDir,
    [Parameter(Mandatory = $true)]
    [string]$TerminalTitle,
    [Parameter(Mandatory = $true)]
    [string]$Prompt,
    [Parameter(Mandatory = $true)]
    [string]$ProfileName,
    [ValidateSet("9:16", "16:9", "1:1", "4:3", "3:4")]
    [string]$Aspect = "9:16",
    [ValidateSet("nano2", "nano-pro", "image4", "imagen4")]
    [string]$Model = "nano2",
    [int]$GateTimeoutSeconds = 90,
    [switch]$Rehearsal,
    [int]$RehearsalHoldSeconds = 45
)

$ErrorActionPreference = "Stop"
if ($ProfileName -notlike "promo-*") {
    throw "Live promo captures require a dedicated profile named promo-*"
}
if (-not (Get-Command gflow -ErrorAction SilentlyContinue)) {
    throw "gflow is not installed on PATH"
}

$generatedDir = Join-Path $CaptureDir "generated"
$gatePath = Join-Path $CaptureDir "start.signal"
$donePath = Join-Path $CaptureDir "done.signal"
$exitCodePath = Join-Path $CaptureDir "exit-code.txt"
$transcriptPath = Join-Path $CaptureDir "terminal-transcript.txt"

$Host.UI.RawUI.WindowTitle = $TerminalTitle
try {
    $buffer = $Host.UI.RawUI.BufferSize
    $buffer.Width = 115
    $buffer.Height = 2000
    $Host.UI.RawUI.BufferSize = $buffer
    $window = $Host.UI.RawUI.WindowSize
    $window.Width = 115
    $window.Height = 38
    $Host.UI.RawUI.WindowSize = $window
} catch {
    # OBS captures the window directly even when this host cannot resize it.
}

$env:GFLOW_CLI_HEADLESS = "false"
$env:PYTHONUNBUFFERED = "1"
$env:GFLOW_CLI_DB_PATH = Join-Path $CaptureDir "catalog.db"

New-Item -ItemType Directory -Path $generatedDir -Force | Out-Null
Start-Transcript -LiteralPath $transcriptPath -Force | Out-Null

try {
    Clear-Host
    Write-Host "GFLOW / LIVE CAPTURE" -ForegroundColor Cyan
    Write-Host "real installed CLI + headed Playwright browser" -ForegroundColor DarkGray
    Write-Host ""
    Write-Host "Recorder preflight: terminal source locked" -ForegroundColor Green

    if ($Rehearsal) {
        Write-Host "ZERO-CREDIT REHEARSAL / NO GENERATION" -ForegroundColor Yellow
        Write-Host "PS> gflow --version" -ForegroundColor White
        & gflow --version
        Write-Host "PS> gflow image t2i `"$Prompt`"" -ForegroundColor White
        Write-Host "    --aspect $Aspect --model $Model --count 1 --profile $ProfileName" -ForegroundColor White
        Start-Sleep -Seconds $RehearsalHoldSeconds
        Set-Content -LiteralPath $exitCodePath -Value 0 -Encoding ascii
        return
    }

    Write-Host "Waiting for OBS to release the live command..." -ForegroundColor Yellow

    $gateDeadline = (Get-Date).AddSeconds($GateTimeoutSeconds)
    while (-not (Test-Path -LiteralPath $gatePath)) {
        if ((Get-Date) -gt $gateDeadline) {
            throw "OBS did not release start.signal within $GateTimeoutSeconds seconds"
        }
        Start-Sleep -Milliseconds 250
    }

    Clear-Host
    Write-Host "GFLOW / LIVE E2E" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "PS> gflow --version" -ForegroundColor White
    & gflow --version
    Start-Sleep -Milliseconds 900
    Write-Host ""
    Write-Host "PS> gflow image t2i `"$Prompt`"" -ForegroundColor White
    Write-Host "    --aspect $Aspect --model $Model --count 1" -ForegroundColor White
    Write-Host "    --profile $ProfileName --out `"$generatedDir`"" -ForegroundColor White
    Start-Sleep -Milliseconds 1200

    & gflow image t2i $Prompt `
        --aspect $Aspect `
        --model $Model `
        --count 1 `
        --profile $ProfileName `
        --out $generatedDir
    $gflowExit = $LASTEXITCODE

    Write-Host ""
    Write-Host "PS> Get-ChildItem `"$generatedDir`"" -ForegroundColor White
    Get-ChildItem -LiteralPath $generatedDir | Format-Table Name, Length, LastWriteTime
    if ($gflowExit -eq 0) {
        Write-Host "LIVE RUN COMPLETE / exit 0" -ForegroundColor Green
    } else {
        Write-Host "LIVE RUN FAILED / exit $gflowExit" -ForegroundColor Red
    }
    Set-Content -LiteralPath $exitCodePath -Value $gflowExit -Encoding ascii
} catch {
    Write-Host "LIVE RUN ERROR: $($_.Exception.Message)" -ForegroundColor Red
    Set-Content -LiteralPath $exitCodePath -Value 99 -Encoding ascii
} finally {
    Set-Content -LiteralPath $donePath -Value (Get-Date).ToString("o") -Encoding ascii
    Start-Sleep -Seconds 12
    Stop-Transcript | Out-Null
}
