# Isuru VFX Studio - get your website onto this computer (used by the Setup installer on a new / formatted PC)
#   [1] Download the latest website + Studio from GitHub   (needs internet, ~400 MB)
#   [2] Restore from a backup ZIP (USB)                     (IsuruVFX-Backup-*.zip - also brings back Inbox / Master keys)
# Nothing that already exists is deleted. If a website folder is already here, this script does nothing.
param([string]$owner = 'isuru2097-collab', [string]$repo = 'isuruvfx-site', [switch]$force)
$ErrorActionPreference = 'Stop'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$base = Split-Path -Parent $PSScriptRoot
$web  = Join-Path $base 'website'
$Host.UI.RawUI.WindowTitle = 'Isuru VFX Studio - Setup'

function Say($m, $c = 'Gray') { Write-Host "  $m" -ForegroundColor $c }
function CopyTree($from, $to) { New-Item -ItemType Directory -Force -Path $to | Out-Null; & robocopy.exe $from $to /E /R:1 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null; if ($LASTEXITCODE -ge 8) { throw "Copy failed: $from" } }

Write-Host ''
Say 'ISURU VFX STUDIO  -  website eka me computer ekata ganna' Cyan
Say '-----------------------------------------------------------'
if ((Test-Path (Join-Path $web 'data.js')) -and -not $force) { Say 'Website folder eka kalinma thiyenawa - kisi deyak wenas karanne naha.' Green; exit 0 }

Say '[1] GitHub eken download karanna  (internet one, ~400 MB, minutes 5-20)'
Say '[2] Backup ZIP eken restore karanna (USB eke thiyena IsuruVFX-Backup-....zip)'
$v = Read-Host '  1 hari 2 type karala Enter obanna (Enter = 1)'

if ($v -eq '2') {
  Add-Type -AssemblyName System.Windows.Forms
  $dlg = New-Object System.Windows.Forms.OpenFileDialog
  $dlg.Title = 'IsuruVFX-Backup-....zip file eka thoranna'
  $dlg.Filter = 'Isuru VFX backup (*.zip)|*.zip'
  if ($dlg.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { Say 'ZIP ekak thore naha. Setup eka aye run karala try karanna.' Yellow; exit 2 }
  $tmp = Join-Path $env:TEMP ('isuruvfx-restore-' + (Get-Date -Format 'yyyyMMddHHmmss'))
  Say "Extract karanawa: $([IO.Path]::GetFileName($dlg.FileName)) ..." Yellow
  [IO.Compression.ZipFile]::ExtractToDirectory($dlg.FileName, $tmp)
  $src = $tmp; if (-not (Test-Path (Join-Path $src 'website')) -and (Get-ChildItem $src -Directory).Count -eq 1) { $src = (Get-ChildItem $src -Directory)[0].FullName }
  if (-not (Test-Path (Join-Path $src 'website\data.js'))) { Say 'Me ZIP eke website folder eka naha. Hari backup ZIP eka thoranna.' Red; exit 3 }
  Get-ChildItem $src -Force | ForEach-Object { if ($_.PSIsContainer) { CopyTree $_.FullName (Join-Path $base $_.Name) } else { Copy-Item $_.FullName -Destination $base -Force } }
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  Say 'Backup eken restore una (website, Studio, registrations, Inbox / Master settings).' Green
  exit 0
}

# ---------- [1] GitHub ----------
$url = "https://codeload.github.com/$owner/$repo/zip/refs/heads/main"
$zip = Join-Path $env:TEMP 'isuruvfx-site-latest.zip'
Say "GitHub eken download karanawa ($owner/$repo) ..." Yellow
try {
  $req = [Net.HttpWebRequest]::Create($url); $req.UserAgent = 'IsuruVFX-Studio-Setup'; $req.Timeout = 60000; $req.ReadWriteTimeout = 300000
  $res = $req.GetResponse(); $len = $res.ContentLength; $in = $res.GetResponseStream()
  $out = [IO.File]::Create($zip); $buf = New-Object byte[] 1048576; $got = 0; $next = 0
  while (($n = $in.Read($buf, 0, $buf.Length)) -gt 0) {
    $out.Write($buf, 0, $n); $got += $n
    if ($got -ge $next) { $mb = [math]::Round($got / 1MB); if ($len -gt 0) { Write-Host ("`r  {0} MB / {1} MB   " -f $mb, [math]::Round($len / 1MB)) -NoNewline } else { Write-Host ("`r  {0} MB downloaded   " -f $mb) -NoNewline }; $next = $got + 5MB }
  }
  $out.Close(); $in.Close(); $res.Close(); Write-Host ''
} catch {
  Write-Host ''; Say ("Download eka fail una: " + $_.Exception.Message) Red
  Say 'Internet eka check karala Setup eka aye run karanna, nathnam [2] Backup ZIP eken restore karanna.' Yellow
  exit 4
}
Say 'Extract karanawa ...' Yellow
$tmp = Join-Path $env:TEMP ('isuruvfx-site-' + (Get-Date -Format 'yyyyMMddHHmmss'))
[IO.Compression.ZipFile]::ExtractToDirectory($zip, $tmp)
$top = (Get-ChildItem $tmp -Directory | Select-Object -First 1).FullName
if (-not (Test-Path (Join-Path $top 'website\data.js'))) { Say 'Download karapu eke website folder eka naha.' Red; exit 5 }
CopyTree (Join-Path $top 'website') $web
# the full desktop Studio (scripts, tools) is kept in GitHub under desktop/
if (Test-Path (Join-Path $top 'desktop\studio')) { CopyTree (Join-Path $top 'desktop\studio') (Join-Path $base 'studio') }
foreach ($f in @(Get-ChildItem (Join-Path $top 'desktop') -File -ErrorAction SilentlyContinue)) { Copy-Item $f.FullName -Destination $base -Force }
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue; Remove-Item $zip -Force -ErrorAction SilentlyContinue
Say 'Website eka GitHub eken download una!' Green
Say 'Note: Inbox / Master lessons keys saha GitHub token eka security nisa GitHub eke naha.' Gray
Say '      Studio -> Tools -> GitHub setup eken token eka aye danna; Inbox / Master keys backup USB eken copy karanna.' Gray
exit 0
