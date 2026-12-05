# MedScan Pro - Local Demonstration Shutdown Script
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
$activeStateDir = Join-Path $rootDir "emulator-data\active_session_export"

Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host " MEDSCAN PRO - STOPPING LOCAL DEMO SERVICES SAFELY" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

# 1. Gracefully export active emulator data before terminating processes
$firestoreInUse = Get-NetTCPConnection -LocalPort 8085 -State Listen -ErrorAction SilentlyContinue
if ($firestoreInUse) {
    Write-Host "[PERSISTENCE] Exporting active emulator state to '$activeStateDir'..." -ForegroundColor Cyan
    $firebaseCmdObj = Get-Command "firebase.cmd" -ErrorAction SilentlyContinue
    if (-not $firebaseCmdObj) { $firebaseCmdObj = Get-Command "firebase" -ErrorAction SilentlyContinue }
    $firebaseExe = if ($firebaseCmdObj) { $firebaseCmdObj.Source } else { "firebase" }
    
    if (-not (Test-Path $activeStateDir)) {
        New-Item -ItemType Directory -Path $activeStateDir -Force | Out-Null
    }
    
    try {
        Set-Location $rootDir
        & $firebaseExe emulators:export "emulator-data\active_session_export" --project demo-medscan-local --force 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[PERSISTENCE] Active emulator state successfully saved!" -ForegroundColor Green
        } else {
            Write-Host "[PERSISTENCE] Export command completed with exit code $LASTEXITCODE." -ForegroundColor Yellow
        }
    } catch {
        Write-Host "[PERSISTENCE] Note: Emulator export encountered an issue; proceeding with shutdown." -ForegroundColor Yellow
    }
}

$ports = @(9099, 8085, 9199, 4000, 3000)

foreach ($port in $ports) {
    $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    if ($connections) {
        foreach ($conn in $connections) {
            $pidToKill = $conn.OwningProcess
            try {
                $process = Get-Process -Id $pidToKill -ErrorAction SilentlyContinue
                if ($process) {
                    Write-Host "Terminating process '$($process.ProcessName)' (PID $pidToKill) on port $port..." -ForegroundColor Yellow
                    Stop-Process -Id $pidToKill -Force -ErrorAction SilentlyContinue
                }
            } catch {
                Write-Host "Could not terminate process PID $pidToKill" -ForegroundColor Red
            }
        }
    }
}

Write-Host "`n[OK] All MedScan Pro local services and emulators stopped successfully." -ForegroundColor Green
Write-Host "===============================================================" -ForegroundColor Cyan
