@echo off
title Isuru VFX - Sync Registrations
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\sync-registrations.ps1"
pause
