# Isuru VFX Studio helper - runs hidden while the Studio is open (started by launcher.vbs).
# The Studio's Tools page drops  status\do-<task>.flag  and this runs the matching tool.
. (Join-Path $PSScriptRoot 'common.ps1')
$ErrorActionPreference = 'Continue'
$created = $false
$mx = New-Object System.Threading.Mutex($true, 'Global\IsuruVFX_StudioHelper2', [ref]$created)
if (-not $created) { exit 0 }
$S = $PSScriptRoot
# task = @(script, arguments, 'hidden' | 'window')
$T = @{
  'github'      = @('github-sync.ps1', '-quiet', 'hidden')
  'backup'      = @('backup.ps1', '-quiet', 'hidden')
  'regsync'     = @('sync-registrations.ps1', '-quiet', 'hidden')
  'publish'     = @('publish.ps1', '', 'window')
  'backupdir'   = @('backup.ps1', '-choose', 'window')
  'domain'      = @('domain.ps1', '', 'window')
  'domaincheck' = @('domain.ps1', '-check', 'window')
  'ftpsetup'    = @('hosting2.ps1', '-setup', 'window')
  'ftppublish'  = @('publish.ps1', '-ftp', 'window')
  'netlifykey'  = @('publish.ps1', '-reset', 'window')
  'githubsetup' = @('github-sync.ps1', '-setup', 'window')
  'compress'    = @('compress.ps1', '', 'window')
  'restore'     = @('restore.ps1', '', 'window')
}
function Mark($name, $state, $ok) { IV-Status ('task-' + $name) ([ordered]@{ state = $state; ok = $ok }) }
$end = (Get-Date).AddHours(16); $beat = Get-Date '2000-01-01'
while ((Get-Date) -lt $end) {
  if (((Get-Date) - $beat).TotalSeconds -ge 15) { IV-Status 'helper2' ([ordered]@{ alive = $true }); $beat = Get-Date }
  $old = Join-Path $IV_STATUS 'sync-now.flag'; if (Test-Path $old) { Move-Item $old (Join-Path $IV_STATUS 'do-github.flag') -Force -ErrorAction SilentlyContinue }
  foreach ($f in @(Get-ChildItem $IV_STATUS -Filter 'do-*.flag' -ErrorAction SilentlyContinue)) {
    $name = $f.BaseName.Substring(3); Remove-Item $f.FullName -Force -ErrorAction SilentlyContinue
    if (-not $T.ContainsKey($name)) { continue }
    $job = $T[$name]; $file = Join-Path $S $job[0]
    if ($job[2] -eq 'hidden') {
      Mark $name 'running' $null
      $a = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $file + '" ' + $job[1]
      $p = Start-Process powershell.exe -ArgumentList $a -WindowStyle Hidden -PassThru -Wait
      Mark $name 'done' ($p.ExitCode -eq 0)
    } else {
      $cmd = "& '" + $file.Replace("'", "''") + "' " + $job[1] + "; Write-Host ''; Read-Host '  Iwarai. Enter obala me window eka close karanna' | Out-Null"
      Start-Process powershell.exe -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -Command "' + $cmd + '"') -WorkingDirectory $S
      Mark $name 'opened' $true
    }
  }
  Start-Sleep -Seconds 2
}
