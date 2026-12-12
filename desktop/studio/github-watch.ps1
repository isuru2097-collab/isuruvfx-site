# Isuru VFX - runs hidden while the Studio is open. When the Studio's "Update website" button
# drops status\sync-now.flag, this uploads the changes to GitHub right away.
. (Join-Path $PSScriptRoot 'common.ps1')
$ErrorActionPreference = 'Continue'
$created = $false
$mx = New-Object System.Threading.Mutex($true, 'Global\IsuruVFX_GitHubWatch', [ref]$created)
if (-not $created) { exit 0 }
$flag = Join-Path $IV_STATUS 'sync-now.flag'
$end = (Get-Date).AddHours(14)
while ((Get-Date) -lt $end) {
  if (Test-Path $flag) {
    Remove-Item $flag -Force -ErrorAction SilentlyContinue
    IV-Status 'github-run' ([ordered]@{ running = $true })
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File (Join-Path $PSScriptRoot 'github-sync.ps1') -quiet
    IV-Status 'github-run' ([ordered]@{ running = $false })
  }
  Start-Sleep -Seconds 2
}
