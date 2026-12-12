@echo off
title Install Isuru VFX Studio
echo.
echo   Installing Isuru VFX Studio ...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0studio\install.ps1"
echo.
pause
