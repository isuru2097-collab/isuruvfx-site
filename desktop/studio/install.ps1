# Isuru VFX Studio - creates Desktop and Start Menu shortcuts
#   -noLaunch : do not open the Studio at the end (the Setup installer opens it itself)
param([switch]$noLaunch)
$ErrorActionPreference = 'Stop'
$studio = $PSScriptRoot
$html   = Join-Path $studio 'studio.html'
$icon   = Join-Path $studio 'icon.ico'
$url    = ([System.Uri]$html).AbsoluteUri

$browsers = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
)
$exe = $browsers | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $exe) { Write-Host "Microsoft Edge / Chrome hoyaganna bari una. Edge install karala aye try karanna." -ForegroundColor Red; exit 1 }

$ws = New-Object -ComObject WScript.Shell
$targets = @(
  (Join-Path ([Environment]::GetFolderPath('Desktop'))  'Isuru VFX Studio.lnk'),
  (Join-Path ([Environment]::GetFolderPath('Programs')) 'Isuru VFX Studio.lnk')
)
$launcher = Join-Path $studio 'launcher.vbs'
foreach ($t in $targets) {
  $lnk = $ws.CreateShortcut($t)
  $lnk.TargetPath       = "$env:SystemRoot\System32\wscript.exe"
  $lnk.Arguments        = "`"$launcher`" `"$exe`" `"--app=$url`" `"--window-size=1440,920`""
  $lnk.IconLocation     = "$icon,0"
  $lnk.WorkingDirectory = $studio
  $lnk.Description      = 'Isuru VFX Studio - website manager'
  $lnk.Save()
}

# Shortcut to open the website itself
$site = Join-Path (Split-Path -Parent $studio) 'website\index.html'
$lnk2 = $ws.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Isuru VFX Website.lnk'))
$lnk2.TargetPath   = $exe
$lnk2.Arguments    = "`"" + ([System.Uri]$site).AbsoluteUri + "`""
$lnk2.IconLocation = "$icon,0"
$lnk2.Save()

# Everything (publish, backup, domain, compress, GitHub update ...) is now inside the Studio -> Tools page.
# Remove the old extra desktop icons so only "Isuru VFX Studio" + "Isuru VFX Website" stay.
foreach ($old in 'Compress Video (Isuru VFX).lnk','Publish Isuru VFX.lnk','Isuru VFX Tools.lnk') { Remove-Item (Join-Path ([Environment]::GetFolderPath('Desktop')) $old) -Force -ErrorAction SilentlyContinue }
# Start the Studio helper now (Tools buttons work at once)
Start-Process powershell.exe -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + (Join-Path $studio 'studio-helper.ps1') + '"') -WindowStyle Hidden

# Daily automatic backup (9:15 PM) - to the USB / other drive you choose
$bk = Join-Path $studio 'backup.ps1'
try {
  schtasks.exe /Create /F /SC DAILY /ST 21:15 /TN "IsuruVFX Daily Backup" /TR "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$bk`" -quiet" | Out-Null
  Write-Host "  Daily backup: ON (9:15 PM + Studio open karana hama dawasakama)" -ForegroundColor Green
} catch { }
$hj = Join-Path (Split-Path -Parent $studio) 'hosting.json'
$hasFolder = $false; if (Test-Path $hj) { try { $hasFolder = [bool]((Get-Content $hj -Raw | ConvertFrom-Json).backupFolder) } catch {} }
if (-not $hasFolder) {
  Write-Host ""
  Write-Host "  BACKUP: website eka backup wenna one folder eka thoranna (USB / wena drive ekak)." -ForegroundColor Cyan
  & powershell -NoProfile -ExecutionPolicy Bypass -File $bk
}

# Phone Studio: PC <-> GitHub sync every 5 minutes (only does something after "GitHub setup")
$gv = Join-Path $studio 'github-sync-hidden.vbs'
try { schtasks.exe /Create /F /SC MINUTE /MO 5 /TN "IsuruVFX GitHub Sync" /TR "wscript.exe `"$gv`"" | Out-Null; Write-Host "  Phone sync: ON (every 5 minutes)" -ForegroundColor Green } catch { }

# Academy registrations: auto-download every 5 minutes (hidden, no window)
$vbs = Join-Path $studio 'sync-hidden.vbs'
try {
  schtasks.exe /Create /F /SC MINUTE /MO 5 /TN "IsuruVFX Registrations Sync" /TR "wscript.exe `"$vbs`"" | Out-Null
  Write-Host "  Registrations auto-sync: ON (every 5 minutes)" -ForegroundColor Green
  Start-Process wscript.exe -ArgumentList "`"$vbs`""
} catch { Write-Host "  Registrations auto-sync set karanna bari una (Studio eke Sync Registrations.bat use karanna)." -ForegroundColor Yellow }

Write-Host ""
Write-Host "  Isuru VFX Studio install una!  (Desktop eke icon eka balanna)" -ForegroundColor Green
Write-Host ""
if (-not $noLaunch) { Start-Process $exe -ArgumentList "--app=`"$url`"","--window-size=1440,920" }
