# Isuru VFX Tools - one menu for publish / domain / 2nd hosting / backup / registrations
. (Join-Path $PSScriptRoot 'common.ps1')
$ErrorActionPreference = 'Continue'
function Run($f, $a) { & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot $f) @a }
while ($true) {
  $H = IV-Hosting; $b = IV-ReadJson (Join-Path $IV_STATUS 'backup.json'); $d = IV-ReadJson (Join-Path $IV_STATUS 'domain.json')
  Clear-Host
  Write-Host ""
  Write-Host "   ISURU VFX  TOOLS" -ForegroundColor Red
  Write-Host "   ================" -ForegroundColor DarkGray
  Write-Host ("   Site    : " + (IV-SiteUrl)) -ForegroundColor Gray
  Write-Host ("   Domain  : " + $(if (IV-Domain) { "$(IV-Domain)  -  $(if ($d) { $d.message } else { 'not checked' })" } else { 'thama naha' })) -ForegroundColor Gray
  $g = IV-ReadJson (Join-Path $IV_STATUS 'github.json')
  Write-Host ("   Phone   : " + $(if ($g) { "$($g.message)  $($g.time)" } else { 'GitHub setup karala naha' })) -ForegroundColor Gray
  Write-Host ("   Backup  : " + $(if ($b) { "$($b.message)  $($b.time)" } else { 'thama naha' })) -ForegroundColor Gray
  Write-Host ""
  Write-Host "   [1]  Publish website  (Netlify + 2nd hosting + backup)"
  Write-Host "   [2]  Backup now"
  Write-Host "   [3]  Backup folder eka thoranna / wenas karanna  (USB / wena drive)"
  Write-Host "   [4]  Domain eka connect karanna  (isuruvfx.com -> Netlify)"
  Write-Host "   [5]  Domain / HTTPS check karanna"
  Write-Host "   [6]  2nd hosting setup  (cPanel / FTP)"
  Write-Host "   [7]  2nd hosting ekata witharak publish"
  Write-Host "   [8]  Academy registrations sync"
  Write-Host "   [9]  Netlify token eka wenas karanna"
  Write-Host "   [10] GitHub setup  (phone Studio app + free site)"
  Write-Host "   [11] GitHub sync now  (PC <-> phone)"
  Write-Host "   [0]  Exit"
  Write-Host ""
  $c = Read-Host "   Number eka type karala Enter"
  Write-Host ""
  switch ($c) {
    '1' { Run 'publish.ps1' @() }
    '2' { Run 'backup.ps1' @() }
    '3' { Run 'backup.ps1' @('-choose') }
    '4' { Run 'domain.ps1' @() }
    '5' { Run 'domain.ps1' @('-check') }
    '6' { Run 'hosting2.ps1' @('-setup') }
    '7' { Run 'publish.ps1' @('-ftp') }
    '8' { Run 'sync-registrations.ps1' @() }
    '9' { Run 'publish.ps1' @('-reset') }
    '10' { Run 'github-sync.ps1' @('-setup') }
    '11' { Run 'github-sync.ps1' @() }
    '0' { exit }
    default { continue }
  }
  Write-Host ""; Read-Host "   Enter obala menu ekata yanna" | Out-Null
}
