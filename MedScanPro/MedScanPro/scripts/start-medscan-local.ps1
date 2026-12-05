# MedScan Pro - Single Command Local Demonstration Startup Script
param(
    [switch]$NoBrowser = $false,
    [switch]$SkipSeed = $false
)

$ErrorActionPreference = "Continue"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
$webDir = Join-Path $rootDir "web"

Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host " MEDSCAN PRO - STARTING COMPLETE LOCAL FYP DEMONSTRATION" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

# 1. Resolve Windows-compatible Firebase CLI executable (firebase.cmd)
$firebaseCmdObj = Get-Command "firebase.cmd" -ErrorAction SilentlyContinue
if (-not $firebaseCmdObj) {
    $firebaseCmdObj = Get-Command "firebase" -ErrorAction SilentlyContinue
}

if (-not $firebaseCmdObj) {
    Write-Host "[ERROR] Firebase CLI was not found in your system PATH." -ForegroundColor Red
    Write-Host "Please ensure Firebase CLI is installed: npm install -g firebase-tools" -ForegroundColor Yellow
    exit 1
}

$firebaseExe = $firebaseCmdObj.Source
Write-Host "Using Firebase CLI: $firebaseExe" -ForegroundColor DarkGray

# 2. Check for active emulators or Next.js
$authInUse = Get-NetTCPConnection -LocalPort 9099 -State Listen -ErrorAction SilentlyContinue
$firestoreInUse = Get-NetTCPConnection -LocalPort 8085 -State Listen -ErrorAction SilentlyContinue

if ($authInUse -or $firestoreInUse) {
    Write-Host "[INFO] Firebase emulators are already active on ports 9099/8085." -ForegroundColor Yellow
} else {
    Write-Host "[1/4] Launching Firebase Local Emulators (Auth, Firestore, Storage)..." -ForegroundColor Yellow
    Set-Location $rootDir
    
    $masterBaseline = Join-Path $rootDir "test-artifacts\backups\post_100_med_expansion_20261116\native_emulator_export"
    $activeStateDir = Join-Path $rootDir "emulator-data\active_session_export"

    if (-not (Test-Path (Join-Path $activeStateDir "firebase-export-metadata.json"))) {
        Write-Host "[PERSISTENCE] Initializing active session state from master 100-medicine baseline..." -ForegroundColor Cyan
        if (-not (Test-Path $activeStateDir)) {
            New-Item -ItemType Directory -Path $activeStateDir -Force | Out-Null
        }
        Copy-Item -Path "$masterBaseline\*" -Destination $activeStateDir -Recurse -Force
    } else {
        Write-Host "[PERSISTENCE] Resuming from existing active session state ($activeStateDir)." -ForegroundColor Green
    }

    $activeStateRel = "emulator-data\active_session_export"
    $emulatorArgList = @("emulators:start", "--only", "auth,firestore,storage", "--project", "demo-medscan-local", "--import", $activeStateRel, "--export-on-exit", $activeStateRel)
    try {
        if ($firebaseExe -like "*.cmd") {
            $emulatorProcess = Start-Process -FilePath $firebaseExe -ArgumentList $emulatorArgList -WorkingDirectory $rootDir -PassThru -NoNewWindow
        } else {
            $emulatorProcess = Start-Process -FilePath "cmd.exe" -ArgumentList (@("/c", "firebase") + $emulatorArgList) -WorkingDirectory $rootDir -PassThru -NoNewWindow
        }
    } catch {
        Write-Host "[INFO] Direct start failed ($($_)). Attempting fallback via cmd.exe wrapper..." -ForegroundColor Yellow
        $emulatorProcess = Start-Process -FilePath "cmd.exe" -ArgumentList (@("/c", "firebase") + $emulatorArgList) -WorkingDirectory $rootDir -PassThru -NoNewWindow
    }
    
    # Wait for Firestore & Auth to become responsive with early failure detection
    Write-Host "Waiting for Firebase Emulators to initialize (Ports 9099, 8085)..." -NoNewline
    $ready = $false
    $timeoutSeconds = 35
    for ($i = 0; $i -lt $timeoutSeconds; $i++) {
        Start-Sleep -Seconds 1
        Write-Host "." -NoNewline
        
        # Immediate crash detection
        if ($emulatorProcess -and $emulatorProcess.HasExited) {
            Write-Host ""
            Write-Host "[ERROR] Firebase Emulator process (PID $($emulatorProcess.Id)) terminated unexpectedly with exit code $($emulatorProcess.ExitCode)!" -ForegroundColor Red
            Write-Host "Possible causes:" -ForegroundColor Yellow
            Write-Host "  1. Port collision (run .\scripts\check-medscan-local.ps1)" -ForegroundColor Yellow
            Write-Host "  2. Missing Java JDK runtime (required for Firestore emulator jar)" -ForegroundColor Yellow
            Write-Host "  3. Inspect firestore-debug.log or ui-debug.log in the project root." -ForegroundColor Yellow
            exit 1
        }
        
        $testAuth = Test-NetConnection -ComputerName 127.0.0.1 -Port 9099 -InformationLevel Quiet -WarningAction SilentlyContinue
        $testFirestore = Test-NetConnection -ComputerName 127.0.0.1 -Port 8085 -InformationLevel Quiet -WarningAction SilentlyContinue
        
        if ($testAuth -and $testFirestore) {
            $ready = $true
            break
        }
    }
    Write-Host ""
    if (-not $ready) {
        Write-Host "[ERROR] Firebase Emulators did not respond within $timeoutSeconds seconds." -ForegroundColor Red
        Write-Host "Please check whether a firewall is blocking ports or run .\scripts\check-medscan-local.ps1." -ForegroundColor Yellow
        exit 1
    }
    Write-Host "[OK] Firebase Local Emulators (Auth & Firestore) are operational!" -ForegroundColor Green
}

# 3. Seed Data (Only if active state did not exist or SkipSeed is false and explicitly requested)
if (-not $SkipSeed -and -not (Test-Path (Join-Path $rootDir "emulator-data\active_session_export\firebase-export-metadata.json"))) {
    Write-Host "`n[2/4] Ensuring core demonstration accounts and master records exist..." -ForegroundColor Yellow
    Set-Location $webDir
    $env:FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099"
    $env:FIRESTORE_EMULATOR_HOST = "127.0.0.1:8085"
    $env:FIREBASE_STORAGE_EMULATOR_HOST = "127.0.0.1:9199"
    $env:GCLOUD_PROJECT = "demo-medscan-local"
    node scripts/seed-emulator.mjs
} else {
    Write-Host "`n[2/4] Active session data preserved (100 medicines & accounts imported)." -ForegroundColor Green
}

# 4. Detect LAN IP for physical device demonstration
$lanIps = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | 
    Where-Object { $_.InterfaceAlias -notmatch 'Loopback' -and $_.IPAddress -notmatch '^169\.254\.' } | 
    Select-Object -ExpandProperty IPAddress
$primaryLanIp = if ($lanIps) { $lanIps[0] } else { "127.0.0.1" }

# 5. Display Summary Information
Write-Host "`n===============================================================" -ForegroundColor Cyan
Write-Host " MEDSCAN PRO DEMO ENVIRONMENT READY!" -ForegroundColor Green
Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host "Web Application Portal : http://localhost:3000" -ForegroundColor White
Write-Host "Admin Portal URL       : http://localhost:3000/admin" -ForegroundColor White
Write-Host "Company Portal URL     : http://localhost:3000/company/dashboard" -ForegroundColor White
Write-Host "Firebase Emulator UI   : http://localhost:4000" -ForegroundColor White
Write-Host "`nDEFAULT DEMO CREDENTIALS:" -ForegroundColor Yellow
Write-Host "  * Super Admin        : superadmin@medscan.local / AdminPassword123!" -ForegroundColor Cyan
Write-Host "  * Central Admin      : admin@medscan.local      / AdminPassword123!" -ForegroundColor Cyan
Write-Host "  * Pharma Owner       : owner@pharma.local       / CompanyPassword123!" -ForegroundColor Cyan
Write-Host "  * Regulatory Officer : compliance@pharma.local  / CompanyPassword123!" -ForegroundColor Cyan
Write-Host "  * Consumer / Patient : consumer@medscan.local   / ConsumerPassword123!" -ForegroundColor Cyan

Write-Host "`nFLUTTER MOBILE RUN INSTRUCTIONS:" -ForegroundColor Yellow
Write-Host "  * Android Emulator (AVD):" -ForegroundColor Cyan
Write-Host "      cd medscan_mobile" -ForegroundColor White
Write-Host "      flutter run --dart-define=USE_FIREBASE_EMULATOR=true" -ForegroundColor White
Write-Host "  * Physical Phone (over LAN Wi-Fi):" -ForegroundColor Cyan
Write-Host "      cd medscan_mobile" -ForegroundColor White
Write-Host "      flutter run --dart-define=USE_FIREBASE_EMULATOR=true --dart-define=FIREBASE_EMULATOR_HOST=$primaryLanIp" -ForegroundColor White
Write-Host "===============================================================" -ForegroundColor Cyan

# 6. Start Next.js Web Portal
$nextInUse = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($nextInUse) {
    Write-Host "`n[INFO] Port 3000 is already in use (PID $($nextInUse[0].OwningProcess)). Next.js is already running." -ForegroundColor Green
    Write-Host "Access the application at http://localhost:3000" -ForegroundColor Cyan
} else {
    Write-Host "`n[4/4] Starting Next.js Web Development Server on port 3000..." -ForegroundColor Yellow
    Set-Location $webDir
    npm run dev -- -H 0.0.0.0 -p 3000
}
