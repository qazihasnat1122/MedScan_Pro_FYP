@echo off
title MedScan Pro - Local FYP Launcher
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-medscan-launcher.ps1"
pause
