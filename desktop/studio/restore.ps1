# Isuru VFX - RESTORE everything from a backup ZIP (this file sits in the backup folder)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$here = $PSScriptRoot
Write-Host ""
Write-Host "  ISURU VFX - RESTORE" -ForegroundColor Cyan
Write-Host "  -------------------"
$zips = @(Get-ChildItem $here -Filter 'IsuruVFX-Backup-*.zip' | Sort-Object Name -Descending)
if (-not $zips.Count) { Write-Host "  Me folder eke backup ZIP ekak naha." -ForegroundColor Red; exit 1 }
for ($i = 0; $i -lt [Math]::Min(10, $zips.Count); $i++) { Write-Host ("   [{0}] {1}   ({2} MB)" -f ($i + 1), $zips[$i].Name, [math]::Round($zips[$i].Length / 1MB, 1)) }
$v = Read-Host "  Konna backup eka da? (Enter = 1, aluthma eka)"
$pick = if ($v -match '^\d+$' -and [int]$v -ge 1 -and [int]$v -le $zips.Count) { $zips[[int]$v - 1] } else { $zips[0] }
$def = if (Test-Path 'E:\') { 'E:\Claude web' } else { Join-Path ([Environment]::GetFolderPath('Desktop')) 'Claude web' }
$t = Read-Host "  Kohetada restore karanne? (Enter = $def)"
if (-not $t) { $t = $def }
if ((Test-Path $t) -and @(Get-ChildItem $t -Force).Count) {
  $bk = "$t (old-" + (Get-Date -Format 'yyyyMMdd-HHmm') + ")"
  Write-Host "  '$t' already thiyenawa -> eka '$bk' kiyala nama wenas karanawa (delete karanne naha)." -ForegroundColor Yellow
  Rename-Item -Path $t -NewName (Split-Path $bk -Leaf)
}
New-Item -ItemType Directory -Force -Path $t | Out-Null
Write-Host "  Extract karanawa: $($pick.Name) ..." -ForegroundColor Yellow
[IO.Compression.ZipFile]::ExtractToDirectory($pick.FullName, $t)
Write-Host "  Restore una -> $t" -ForegroundColor Green
$inst = Join-Path $t 'studio\install.ps1'
if (Test-Path $inst) { Write-Host "  Studio eka install karanawa..." -ForegroundColor Yellow; & powershell -NoProfile -ExecutionPolicy Bypass -File $inst }
Write-Host ""
Write-Host "  Iwarai! Studio open wela folder eka ahuwama '$t' select karanna." -ForegroundColor Green
Write-Host "  Palaweni Publish ekedi Netlify token eka aye denna one." -ForegroundColor Gray
