# MedScan Pro - Local Environment & Toolchain Readiness Check
Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host " MEDSCAN PRO - LOCAL FYP DEMONSTRATION DIAGNOSTIC CHECK" -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan

$allPassed = $true

function Test-Executable ($name, $command, $arg) {
    Write-Host -NoNewline "[CHECK] Checking $name... "
    try {
        $out = & $command $arg 2>&1 | Out-String
        if ($LASTEXITCODE -eq 0 -or $out) {
            $firstLine = ($out.Trim() -split "`n")[0]
            Write-Host "FOUND: $firstLine" -ForegroundColor Green
            return $true
        } else {
            Write-Host "FAILED" -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host "NOT FOUND ($arg)" -ForegroundColor Red
        return $false
    }
}

Write-Host "`n1. VERIFYING INSTALLED PREREQUISITES:" -ForegroundColor Yellow
$nodeOk = Test-Executable "Node.js" "node" "--version"
$npmOk = Test-Executable "npm" "npm" "--version"
$javaOk = Test-Executable "Java JDK" "java" "-version"
$firebaseCmdObj = Get-Command "firebase.cmd" -ErrorAction SilentlyContinue
if (-not $firebaseCmdObj) { $firebaseCmdObj = Get-Command "firebase" -ErrorAction SilentlyContinue }
$firebaseExe = if ($firebaseCmdObj) { $firebaseCmdObj.Source } else { "firebase" }
$firebaseOk = Test-Executable "Firebase CLI" $firebaseExe "--version"
$flutterOk = Test-Executable "Flutter SDK" "flutter" "--version"

if (-not ($nodeOk -and $npmOk -and $javaOk -and $firebaseOk -and $flutterOk)) {
    $allPassed = $false
    Write-Host "`n[WARNING] Some toolchain dependencies are missing or not in PATH." -ForegroundColor Yellow
}

Write-Host "`n2. CHECKING LOCAL NETWORK CONFIGURATION:" -ForegroundColor Yellow
$ipAddresses = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | 
    Where-Object { $_.InterfaceAlias -notmatch 'Loopback' -and $_.IPAddress -notmatch '^169\.254\.' } | 
    Select-Object -ExpandProperty IPAddress

if ($ipAddresses) {
    Write-Host "[OK] Detected Local LAN IP(s) for physical device testing:" -ForegroundColor Green
    foreach ($ip in $ipAddresses) {
        Write-Host "  -> $ip (Use: --dart-define=FIREBASE_EMULATOR_HOST=$ip)" -ForegroundColor Cyan
    }
} else {
    Write-Host "[INFO] No non-loopback LAN IP detected. Only Android Emulator (10.0.2.2) and Desktop will be supported." -ForegroundColor Yellow
}

Write-Host "`n3. VERIFYING REQUIRED PORT AVAILABILITY:" -ForegroundColor Yellow
$ports = @(
    @{ Port = 9099; Name = "Firebase Auth Emulator" },
    @{ Port = 8085; Name = "Firebase Firestore Emulator" },
    @{ Port = 9199; Name = "Firebase Storage Emulator" },
    @{ Port = 4000; Name = "Firebase Emulator UI" },
    @{ Port = 3000; Name = "Next.js Web Portal" }
)

foreach ($p in $ports) {
    $portNum = $p.Port
    $portName = $p.Name
    $activeConn = Get-NetTCPConnection -LocalPort $portNum -State Listen -ErrorAction SilentlyContinue
    if ($activeConn) {
        Write-Host "[IN USE] Port $portNum ($portName) is already in use by PID $($activeConn[0].OwningProcess)." -ForegroundColor Yellow
    } else {
        Write-Host "[FREE] Port $portNum ($portName) is available." -ForegroundColor Green
    }
}

Write-Host "`n===============================================================" -ForegroundColor Cyan
if ($allPassed) {
    Write-Host " SYSTEM STATUS: ALL CORE PREREQUISITES VERIFIED & READY!" -ForegroundColor Green
} else {
    Write-Host " SYSTEM STATUS: PLEASE RESOLVE MISSING TOOLS BEFORE STARTING." -ForegroundColor Yellow
}
Write-Host "===============================================================" -ForegroundColor Cyan
