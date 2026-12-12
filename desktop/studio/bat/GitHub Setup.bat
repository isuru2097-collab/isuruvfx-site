@echo off
title Isuru VFX - GitHub setup
cd /d "%~dp0.."
powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Transcript -Path '..\status\github-log.txt' -Force | Out-Null; try { & '.\github-sync.ps1' -setup } catch { Write-Host $_ -ForegroundColor Red }; Stop-Transcript | Out-Null"
echo.
echo  ---- iwarai. Me window eke screenshot ekak Claude ta ewanna ----
pause
