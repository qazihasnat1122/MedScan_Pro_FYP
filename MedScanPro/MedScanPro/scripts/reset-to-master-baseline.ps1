# MedScan Pro - Master Baseline Reset Utility
# Re-initializes 'emulator-data\active_session_export' from the immutable master 100-medicine baseline.
# SAFETY: Master baseline in 'test-artifacts' is strictly READ-ONLY.

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
$masterBaseline = Join-Path $rootDir "test-artifacts\backups\post_100_med_expansion_20261116\native_emulator_export"
$activeStateDir = Join-Path $rootDir "emulator-data\active_session_export"

Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host " MEDSCAN PRO - RESET ACTIVE STATE TO MASTER BASELINE" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

# Check if emulators are running
$firestoreInUse = Get-NetTCPConnection -LocalPort 8085 -State Listen -ErrorAction SilentlyContinue
if ($firestoreInUse) {
    Write-Host "[ERROR] Firebase Emulators are currently running on port 8085." -ForegroundColor Red
    Write-Host "Please run .\scripts\stop-medscan-local.ps1 before resetting state." -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path $masterBaseline)) {
    Write-Host "[ERROR] Master baseline folder not found at: $masterBaseline" -ForegroundColor Red
    exit 1
}

Write-Host "Master Baseline: $masterBaseline" -ForegroundColor DarkGray
Write-Host "Target Active State: $activeStateDir" -ForegroundColor DarkGray
Write-Host "`nThis will reset your local demonstration data back to the clean 100-medicine master dataset." -ForegroundColor Yellow

if (Test-Path $activeStateDir) {
    Remove-Item -Path $activeStateDir -Recurse -Force
}

New-Item -ItemType Directory -Path $activeStateDir -Force | Out-Null
Copy-Item -Path "$masterBaseline\*" -Destination $activeStateDir -Recurse -Force

Write-Host "`n[SUCCESS] Active emulator state successfully reset to 100-medicine master baseline!" -ForegroundColor Green
Write-Host "===============================================================" -ForegroundColor Cyan
