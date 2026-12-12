# Isuru VFX - FULL BACKUP of "Claude web" (website + studio + registrations + settings) to another drive / USB.
#   -choose      : pick the backup folder (folder window)
#   -quiet       : no window output (Task Scheduler / Studio launch)
#   -ifOlder <h> : only backup if the last one is older than <h> hours
#   -fromPublish : called after Publish
param([switch]$choose, [switch]$quiet, [int]$ifOlder = 0, [switch]$fromPublish)
. (Join-Path $PSScriptRoot 'common.ps1')
$Global:IV_QUIET = [bool]$quiet
$H = IV-Hosting
$keep = 15

if ($choose -or (-not $H.backupFolder -and -not $quiet)) {
  Add-Type -AssemblyName System.Windows.Forms
  $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
  $dlg.Description = 'Isuru VFX backup save wenna one folder eka thoranna (wena drive ekak / USB ekak - E: drive eka nemei)'
  $dlg.ShowNewFolderButton = $true
  if ($H.backupFolder -and (Test-Path $H.backupFolder)) { $dlg.SelectedPath = $H.backupFolder }
  if ($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
    $H.backupFolder = $dlg.SelectedPath; IV-SaveHosting $H
    if ($H.backupFolder.Substring(0,2) -ieq $IV_BASE.Substring(0,2)) { IV-Say "Note: Oya thorapu folder eka website eka thiyena drive ekemai ($($IV_BASE.Substring(0,2))). Wena drive ekak / USB ekak hondai." Yellow }
  } elseif (-not $H.backupFolder) { IV-Say 'Backup folder ekak thore naha.' Yellow; exit 0 }
}
$last = IV-ReadJson (Join-Path $IV_STATUS 'backup.json')
if ($ifOlder -gt 0 -and $last -and $last.ok -and $last.time) { try { if (((Get-Date) - [datetime]$last.time).TotalHours -lt $ifOlder) { exit 0 } } catch {} }

if (-not $H.backupFolder) { IV-Status 'backup' ([ordered]@{ ok = $false; folder = ''; message = 'Backup folder eka thama thore naha. Tools -> Backup folder eka thoranna.' }); exit 0 }
$root = $H.backupFolder
if (-not (Test-Path (Split-Path -Qualifier $root))) { IV-Status 'backup' ([ordered]@{ ok = $false; folder = $root; message = "Backup drive eka ($(Split-Path -Qualifier $root)) connect karala naha (USB eka gahala naha?)." }); IV-Say "Backup drive eka connect karala naha: $root" Red; exit 0 }
$dest = Join-Path $root 'IsuruVFX-Backups'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$stamp = Get-Date -Format 'yyyy-MM-dd_HHmm'
$zip = Join-Path $dest "IsuruVFX-Backup-$stamp.zip"
IV-Say "Backup hadanawa -> $zip" Yellow

# ---------- recovery log (what is inside + how things were set up) ----------
$S = $null; try { $S = IV-SiteData } catch {}
$cfg = IV-Netlify
$ds = IV-ReadJson (Join-Path $IV_STATUS 'domain.json')
$regN = 0; $rj = IV-ReadJson (Join-Path $IV_BASE 'registrations\registrations.json'); if ($rj) { $regN = @($rj).Count }
$files = @(Get-ChildItem $IV_BASE -Recurse -File -Force | Where-Object { $_.FullName -notmatch '\\backups\\.*\.zip$' -and $_.FullName -notmatch '\\IsuruVFX-Backups\\' })
$mb = [math]::Round((($files | Measure-Object Length -Sum).Sum) / 1MB, 1)
function Cnt($x) { if ($x) { return @($x).Count } return 0 }
$site = if ($cfg) { "$($cfg.site)" } else { '(set on first Publish)' }
$log = @"
ISURU VFX - RECOVERY LOG
========================
Backup time   : $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
Computer      : $env:COMPUTERNAME  (user: $env:USERNAME)
Original folder: $IV_BASE
Files / size  : $($files.Count) files, $mb MB

WEBSITE ADDRESSES
  Netlify site : $site      (https://$site)
  Own domain   : $(if (IV-Domain) { IV-Domain } else { '(not set yet)' })
  Domain status: $(if ($ds) { $ds.message } else { '-' })
  DNS records  : A  @    -> $IV_NETLIFY_IP
                 CNAME www -> $site
  2nd hosting  : $(if ($H.ftp.host) { "$($H.ftp.host)  user: $($H.ftp.user)  folder: $($H.ftp.folder)  enabled: $($H.ftp.enabled)" } else { '(not set)' })
  Backup folder: $root

WEBSITE CONTENT (data.js)
  Last update  : $(if ($S) { $S.updated } else { '?' })
  Covers       : $(if ($S) { Cnt $S.covers } else { '?' })
  Hero row     : $(if ($S) { Cnt $S.strip } else { '?' })
  Projects     : $(if ($S) { Cnt $S.projects } else { '?' })
  Char. sheets : $(if ($S) { Cnt $S.characters } else { '?' })
  Gallery      : $(if ($S) { Cnt $S.gallery } else { '?' })
  Academy      : $(if ($S -and $S.academy) { "visible=$($S.academy.visible), courses=$(Cnt $S.academy.courses)" } else { '-' })
  Registrations: $regN students

NOT IN THE BACKUP (security - type again on a new computer)
  - Netlify access token  (Publish asks for it.  Netlify -> User settings -> Applications -> new token)
  - 2nd hosting FTP password (Tools -> 2nd hosting setup)
"@
$guide = @"
ISURU VFX - RECOVERY GUIDE  (computer eka nathi unoth / format unoth)
====================================================================
1) Me backup folder eke thiyena "RESTORE Isuru VFX.bat" double-click karanna.
   -> Aluthma backup ZIP eka gannawa, "Claude web" folder eka aye hadanawa,
      Studio eka install karanawa (desktop icons, auto-sync, auto-backup).
   (Windows "protected your PC" kiyala awoth: More info -> Run anyway)

2) Studio eka open wela folder eka ahuwama, aluth "Claude web" folder eka select karanna.

3) Palaweni Publish ekedi Netlify token eka saha site name eka ($site) aye denna.
   Netlify site eka saha domain eka online ehema thiyenawa - kisima deyak naethi wenne naha.

4) 2nd hosting thibba nam: Isuru VFX Tools -> "2nd hosting setup" -> FTP password eka aye denna.

ZIP eka athin open karala balanna one nam: eka sadharana ZIP file ekak.
  website\data.js   = site eke okkoma text / list (template eka)
  website\media\    = okkoma images / videos
  registrations\    = academy registrations + payment slips
  hosting.json      = domain / hosting / backup settings
"@

$n = IV-Zip $IV_BASE $zip '^(backups/.*\.zip|(.*/)?IsuruVFX-Backups/.*)$' @{ 'RECOVERY-LOG.txt' = $log; 'RECOVERY-GUIDE.txt' = $guide }
# loose copies next to the zips (easy to find)
[IO.File]::WriteAllText((Join-Path $dest 'RECOVERY-LOG.txt'), $log, $IV_UTF8)
[IO.File]::WriteAllText((Join-Path $dest 'RECOVERY-GUIDE.txt'), $guide, $IV_UTF8)
Copy-Item (Join-Path $IV_WEB 'data.js') (Join-Path $dest 'site-template-latest.js') -Force
Copy-Item (Join-Path $PSScriptRoot 'restore.ps1') (Join-Path $dest 'restore.ps1') -Force
[IO.File]::WriteAllText((Join-Path $dest 'RESTORE Isuru VFX.bat'), "@echo off`r`ntitle Isuru VFX - Restore`r`npowershell -NoProfile -ExecutionPolicy Bypass -File `"%~dp0restore.ps1`"`r`npause`r`n", (New-Object Text.ASCIIEncoding))
# keep the newest $keep zips
$old = @(Get-ChildItem $dest -Filter 'IsuruVFX-Backup-*.zip' | Sort-Object Name -Descending | Select-Object -Skip $keep)
foreach ($o in $old) { Remove-Item $o.FullName -Force -ErrorAction SilentlyContinue }
$zmb = [math]::Round((Get-Item $zip).Length / 1MB, 1)
$all = @(Get-ChildItem $dest -Filter 'IsuruVFX-Backup-*.zip').Count
IV-Status 'backup' ([ordered]@{ ok = $true; folder = $dest; file = (Split-Path $zip -Leaf); sizeMB = $zmb; files = $n; count = $all; message = "Backup OK ($zmb MB)" })
IV-Say "BACKUP OK  ->  $zip  ($zmb MB, $n files)" Green
