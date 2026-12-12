@echo off
title Isuru VFX - Compress Video
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\compress.ps1" %*
echo.
pause
