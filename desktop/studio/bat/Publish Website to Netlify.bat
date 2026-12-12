@echo off
title Publish Isuru VFX Website
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\publish.ps1" %*
echo.
pause
