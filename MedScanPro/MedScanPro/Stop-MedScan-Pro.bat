@echo off
title MedScan Pro - Stop Local Demonstration Services
color 0C

echo ===============================================================
echo   MEDSCAN PRO - SHUTDOWN LOCAL DEMO SERVICES
echo ===============================================================
echo Stopping emulators and web servers...
echo.

cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\stop-medscan-local.ps1"

echo.
pause
