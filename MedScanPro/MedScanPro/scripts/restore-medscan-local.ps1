# MedScan Pro - Local Emulator Data Restore Utility
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
$backupDir = Join-Path $rootDir "emulator-data"

Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host " MEDSCAN PRO - RESTORING LOCAL EMULATOR STATE" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

Set-Location $rootDir

if (-not (Test-Path $backupDir)) {
    Write-Host "[ERROR] Backup directory '$backupDir' not found." -ForegroundColor Red
    Write-Host "Run .\scripts\backup-medscan-local.ps1 first to generate a snapshot." -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting Firebase Emulators importing data from: $backupDir" -ForegroundColor Yellow

$firebaseCmdObj = Get-Command "firebase.cmd" -ErrorAction SilentlyContinue
if (-not $firebaseCmdObj) { $firebaseCmdObj = Get-Command "firebase" -ErrorAction SilentlyContinue }
$firebaseExe = if ($firebaseCmdObj) { $firebaseCmdObj.Source } else { "firebase" }

& $firebaseExe emulators:start --only auth,firestore,storage --import "emulator-data" --project demo-medscan-local
