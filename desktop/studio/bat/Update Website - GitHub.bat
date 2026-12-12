@echo off
title Isuru VFX - Website update (GitHub)
cd /d "%~dp0.."
echo.
echo   Website eka GitHub ekata update karanawa... (window eka close karanna epa)
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Transcript -Path '..\status\github-log.txt' -Force | Out-Null; try { & '.\github-sync.ps1' } catch { Write-Host $_ -ForegroundColor Red }; Stop-Transcript | Out-Null"
echo.
echo   Minute 2 k inna, ita passe site eka Ctrl+F5 karala balanna:
echo   https://isuru2097-collab.github.io/isuruvfx-site/
echo.
pause
