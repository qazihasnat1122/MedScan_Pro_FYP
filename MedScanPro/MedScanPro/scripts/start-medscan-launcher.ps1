# MedScan Pro - Intelligent Desktop One-Click Launcher
# Router-Independent FYP Demonstration Orchestrator
# STRICT SAFETY INVARIANT: Strictly local emulators (demo-medscan-local). Master baseline is read-only.

param(
    [switch]$NoBrowser = $false
)

$ErrorActionPreference = "Continue"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
$webDir = Join-Path $rootDir "web"
$activeStateDir = Join-Path $rootDir "emulator-data\active_session_export"
$masterBaseline = Join-Path $rootDir "test-artifacts\backups\post_100_med_expansion_20261116\native_emulator_export"

Write-Host "`n===============================================================" -ForegroundColor Cyan
Write-Host " MEDSCAN PRO - LOCAL FYP ONE-CLICK LAUNCHER" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

# 1. Detect actual reachable network IPv4 addresses
$ipEntries = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | 
    Where-Object { $_.InterfaceAlias -notmatch 'Loopback' -and $_.IPAddress -notmatch '^169\.254\.' -and $_.IPAddress -notmatch '^127\.' } |
    Select-Object IPAddress, InterfaceAlias

if ($ipEntries) {
    Write-Host "[NETWORK] Detected active network interfaces:" -ForegroundColor Green
    foreach ($entry in $ipEntries) {
        Write-Host "  -> $($entry.IPAddress) ($($entry.InterfaceAlias))" -ForegroundColor DarkCyan
    }
    $primaryIp = @($ipEntries)[0].IPAddress
} else {
    Write-Host "[NETWORK] No external LAN interface detected; defaulting to 127.0.0.1" -ForegroundColor Yellow
    $primaryIp = "127.0.0.1"
}

# 2. Check and start Firebase Emulators if not running
$authInUse = Get-NetTCPConnection -LocalPort 9099 -State Listen -ErrorAction SilentlyContinue
$firestoreInUse = Get-NetTCPConnection -LocalPort 8085 -State Listen -ErrorAction SilentlyContinue

if ($authInUse -and $firestoreInUse) {
    Write-Host "[SERVICES] Firebase Emulators already active on ports 9099 / 8085." -ForegroundColor Green
} else {
    Write-Host "[SERVICES] Starting Firebase Local Emulators (Auth, Firestore, Storage)..." -ForegroundColor Yellow
    
    # Strictly verify active session export before starting; never overwrite or delete active data
    $metadataFile = Join-Path $activeStateDir "firebase-export-metadata.json"
    $firestoreDir = Join-Path $activeStateDir "firestore_export"
    $authDir = Join-Path $activeStateDir "auth_export"
    
    if (-not (Test-Path $metadataFile) -or -not (Test-Path $firestoreDir) -or -not (Test-Path $authDir)) {
        Write-Host "[ERROR] Active emulator session export is missing or incomplete at '$activeStateDir'." -ForegroundColor Red
        Write-Host "Startup halted to protect data integrity. Please ensure valid active session data is present." -ForegroundColor Yellow
        exit 1
    }
    Write-Host "[PERSISTENCE] Active session export verified ($activeStateDir). Safe import ready." -ForegroundColor Green
    
    $firebaseCmdObj = Get-Command "firebase.cmd" -ErrorAction SilentlyContinue
    if (-not $firebaseCmdObj) { $firebaseCmdObj = Get-Command "firebase" -ErrorAction SilentlyContinue }
    $firebaseExe = if ($firebaseCmdObj) { $firebaseCmdObj.Source } else { "firebase" }
    
    $activeStateRel = "emulator-data\active_session_export"
    $emulatorArgList = @("emulators:start", "--only", "auth,firestore,storage", "--project", "demo-medscan-local", "--import", $activeStateRel, "--export-on-exit", $activeStateRel)
    
    Set-Location $rootDir
    $emulatorProc = Start-Process -FilePath $firebaseExe -ArgumentList $emulatorArgList -WorkingDirectory $rootDir -WindowStyle Minimized -PassThru
    
    Write-Host "Waiting for Firebase Emulators to become responsive..." -NoNewline
    $ready = $false
    for ($i = 0; $i -lt 35; $i++) {
        Start-Sleep -Seconds 1
        Write-Host "." -NoNewline
        $tAuth = Test-NetConnection -ComputerName 127.0.0.1 -Port 9099 -InformationLevel Quiet -WarningAction SilentlyContinue
        $tFirestore = Test-NetConnection -ComputerName 127.0.0.1 -Port 8085 -InformationLevel Quiet -WarningAction SilentlyContinue
        if ($tAuth -and $tFirestore) {
            $ready = $true
            break
        }
    }
    Write-Host ""
    if (-not $ready) {
        Write-Host "[ERROR] Firebase Emulators did not respond in 35 seconds." -ForegroundColor Red
        exit 1
    }
    Write-Host "[SERVICES] Firebase Emulators online (Ports 9099, 8085, 9199)." -ForegroundColor Green
}

# 3. Check and start Next.js Dev Server if not running
$nextInUse = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($nextInUse) {
    Write-Host "[SERVICES] Next.js Web Server already active on port 3000." -ForegroundColor Green
} else {
    Write-Host "[SERVICES] Starting Next.js Web Server on 0.0.0.0:3000 (accessible across LAN)..." -ForegroundColor Yellow
    Set-Location $webDir
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev -- -H 0.0.0.0 -p 3000" -WorkingDirectory $webDir -WindowStyle Minimized
    
    Write-Host "Waiting for Next.js to initialize on port 3000..." -NoNewline
    $nextReady = $false
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Seconds 1
        Write-Host "." -NoNewline
        $tNext = Test-NetConnection -ComputerName 127.0.0.1 -Port 3000 -InformationLevel Quiet -WarningAction SilentlyContinue
        if ($tNext) {
            $nextReady = $true
            break
        }
    }
    Write-Host ""
    if (-not $nextReady) {
        Write-Host "[WARNING] Next.js is still starting up in the background." -ForegroundColor Yellow
    } else {
        Write-Host "[SERVICES] Next.js Web Server online on port 3000." -ForegroundColor Green
    }
}

# 4. Mandatory Health Verification (Checks dataset, Auth, and APIs - Never claims READY solely on ports)
Write-Host "`n[VERIFY] Executing resilient read-only health verification..." -ForegroundColor Yellow
Set-Location $webDir
& node scripts/verify-emulator-health.mjs
$healthExit = $LASTEXITCODE

Write-Host "`n===============================================================" -ForegroundColor Cyan
if ($healthExit -eq 0) {
    Write-Host " MEDSCAN PRO FYP ENVIRONMENT STATUS: READY" -ForegroundColor Green
} else {
    Write-Host " MEDSCAN PRO FYP ENVIRONMENT STATUS: NOT READY (Check details above)" -ForegroundColor Red
}
Write-Host "===============================================================" -ForegroundColor Cyan

# 5. Display Connection Hub Details & Scannable QR Code
$pairingPayload = "medscan://connect?host=$primaryIp&port=3000"
Write-Host "`nPRIMARY CONNECTION HOST : $primaryIp" -ForegroundColor Yellow
Write-Host "PAIRING PAYLOAD         : $pairingPayload" -ForegroundColor White
Write-Host "ADMIN PORTAL URL        : http://localhost:3000/admin" -ForegroundColor White
Write-Host "COMPANY PORTAL URL      : http://localhost:3000/company/dashboard" -ForegroundColor White
Write-Host "FIREBASE EMULATOR UI    : http://localhost:4000" -ForegroundColor White

Write-Host "`nPHONE PAIRING QR CODE (Scan from installed MedScan Pro app):" -ForegroundColor Cyan
try {
    python -c "import qrcode; qr = qrcode.QRCode(); qr.add_data('$pairingPayload'); qr.print_ascii(invert=True)" 2>$null
} catch {
    Write-Host "[INFO] Point phone camera or manual host dialog to: $primaryIp" -ForegroundColor DarkGray
}

Write-Host "`nDEMO CREDENTIALS:" -ForegroundColor Yellow
Write-Host "  * Super Admin        : superadmin@medscan.local / AdminPassword123!" -ForegroundColor DarkCyan
Write-Host "  * Pharma Owner       : owner@pharma.local       / CompanyPassword123!" -ForegroundColor DarkCyan
Write-Host "  * Consumer / Patient : consumer@medscan.local   / ConsumerPassword123!" -ForegroundColor DarkCyan
Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host "Leave this window open during demonstration. Run .\scripts\stop-medscan-local.ps1 to stop.`n" -ForegroundColor DarkGray

# 6. Optionally launch browser portals
if (-not $NoBrowser -and $healthExit -eq 0) {
    Start-Process "http://localhost:3000/admin"
}
