# MedScan Pro - Seed Firebase Emulators with Demonstration Data
$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
$webDir = Join-Path $rootDir "web"

Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host " MEDSCAN PRO - SEEDING LOCAL EMULATORS WITH DEMO DATA" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

Set-Location $webDir

$env:FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099"
$env:FIRESTORE_EMULATOR_HOST = "127.0.0.1:8085"
$env:FIREBASE_STORAGE_EMULATOR_HOST = "127.0.0.1:9199"
$env:GCLOUD_PROJECT = "demo-medscan-local"

node scripts/seed-emulator.mjs

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n[SUCCESS] Emulators seeded successfully!" -ForegroundColor Green
} else {
    Write-Host "`n[ERROR] Seeding failed with exit code $LASTEXITCODE." -ForegroundColor Red
}
