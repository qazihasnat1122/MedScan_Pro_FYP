# MedScan Pro - Local Emulator Data Export & Backup Utility
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
$backupDir = Join-Path $rootDir "emulator-data"

Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host " MEDSCAN PRO - BACKING UP LOCAL EMULATOR STATE" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

Set-Location $rootDir

if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir | Out-Null
}

Write-Host "Exporting active emulator data to: $backupDir" -ForegroundColor Yellow

$firebaseCmdObj = Get-Command "firebase.cmd" -ErrorAction SilentlyContinue
if (-not $firebaseCmdObj) { $firebaseCmdObj = Get-Command "firebase" -ErrorAction SilentlyContinue }
$firebaseExe = if ($firebaseCmdObj) { $firebaseCmdObj.Source } else { "firebase" }

& $firebaseExe emulators:export "emulator-data" --project demo-medscan-local --force

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n[SUCCESS] Local emulator backup successfully created in '$backupDir'!" -ForegroundColor Green
} else {
    Write-Host "`n[ERROR] Emulator backup failed. Ensure emulators are running before export." -ForegroundColor Red
}
