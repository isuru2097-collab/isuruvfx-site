# Isuru VFX - Compress videos for the website (H.264 MP4, web-ready)
$ErrorActionPreference = 'Stop'
$Host.UI.RawUI.WindowTitle = 'Isuru VFX - Compress Video'

function Find-FFmpeg {
  $c = Get-Command ffmpeg -ErrorAction SilentlyContinue
  if ($c) { return $c.Source }
  $cands = @("$env:LOCALAPPDATA\Microsoft\WinGet\Links\ffmpeg.exe", "$env:ProgramFiles\ffmpeg\bin\ffmpeg.exe", "C:\ffmpeg\bin\ffmpeg.exe")
  foreach ($p in $cands) { if (Test-Path $p) { return $p } }
  $pk = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Filter ffmpeg.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($pk) { return $pk.FullName }
  return $null
}

Write-Host ""
Write-Host "  ISURU VFX - Compress Video for Website" -ForegroundColor Cyan
Write-Host "  --------------------------------------"

$ff = Find-FFmpeg
if (-not $ff) {
  Write-Host ""
  Write-Host "  Video compress karanna 'FFmpeg' kiyana free tool eka one." -ForegroundColor Yellow
  Write-Host "  Eka Microsoft 'winget' eken install karanna puluwan (eka parak witharai)."
  $a = Read-Host "  FFmpeg install karanna da? (Y / N)"
  if ($a -match '^[Yy]') {
    winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements
    $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
    $ff = Find-FFmpeg
  }
  if (-not $ff) {
    Write-Host ""
    Write-Host "  FFmpeg hoyaganna bari una. Window eka wahala aye try karanna." -ForegroundColor Red
    Write-Host "  (Nathnam computer eka restart karala aye try karanna.)" -ForegroundColor Red
    exit 1
  }
}

$files = @($args)
if ($files.Count -eq 0) {
  Add-Type -AssemblyName System.Windows.Forms
  $d = New-Object System.Windows.Forms.OpenFileDialog
  $d.Multiselect = $true
  $d.Title = 'Podi karanna one videos select karanna'
  $d.Filter = 'Videos|*.mp4;*.mov;*.mkv;*.avi;*.m4v;*.webm;*.mxf;*.wmv|All files|*.*'
  if ($d.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { exit }
  $files = $d.FileNames
}

Write-Host ""
Write-Host "  Quality eka thoranna:" -ForegroundColor Cyan
Write-Host "   1) Website HQ     - 1080p, hondama quality   (recommended)"
Write-Host "   2) Website Small  - 1080p, podi size"
Write-Host "   3) Mobile / Fast  - 720p, godak podi"
Write-Host "   4) Wide 2560      - 21:9 videos walata (2560 x 1080)"
Write-Host "   5) Original size  - resolution eka wenas wenne ne (21:9, 4K okkoma)"
$ch = Read-Host "  Number eka type karala Enter karanna (Enter witharak = 1)"
switch ($ch) {
  '2' { $crf = 26; $W = 1920; $ab = '128k'; $name = 'Website Small' }
  '3' { $crf = 27; $W = 1280; $ab = '112k'; $name = 'Mobile' }
  '4' { $crf = 22; $W = 2560; $ab = '160k'; $name = 'Wide 2560' }
  '5' { $crf = 22; $W = 100000; $ab = '192k'; $name = 'Original size' }
  default { $crf = 22; $W = 1920; $ab = '160k'; $name = 'Website HQ' }
}

$last = $null
foreach ($f in $files) {
  $in = (Resolve-Path -LiteralPath $f).Path
  $dir = Split-Path -Parent $in
  $base = [IO.Path]::GetFileNameWithoutExtension($in)
  $out = Join-Path $dir ($base + '_web.mp4')
  $n = 2
  while (Test-Path -LiteralPath $out) { $out = Join-Path $dir ("{0}_web{1}.mp4" -f $base, $n); $n++ }

  $inMB = [math]::Round((Get-Item -LiteralPath $in).Length / 1MB, 1)
  Write-Host ""
  Write-Host "  >> $base  ($inMB MB)  ->  $name" -ForegroundColor Yellow
  & $ff -hide_banner -loglevel error -stats -i $in -map '0:v:0' -map '0:a:0?' -c:v libx264 -preset slow -crf $crf -vf "scale='trunc(min($W,iw)/2)*2':-2:flags=lanczos,format=yuv420p" -c:a aac -b:a $ab -movflags +faststart -y $out
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $out)) { Write-Host "     Compress karanna bari una: $base" -ForegroundColor Red; continue }
  $outMB = [math]::Round((Get-Item -LiteralPath $out).Length / 1MB, 1)
  $pct = if ($inMB -gt 0) { [math]::Round(100 - ($outMB / $inMB * 100)) } else { 0 }
  Write-Host ("     DONE:  {0} MB  ->  {1} MB   ({2}% podi una)" -f $inMB, $outMB, $pct) -ForegroundColor Green
  if ($outMB -gt 60) { Write-Host "     Thama 60MB wadi. '2' hari '3' thoranna, nathnam YouTube link ekak use karanna." -ForegroundColor DarkYellow }
  $last = $out
}

if ($last) {
  Write-Host ""
  Write-Host "  Iwarai! Aluth file eka original video eka thiyena folder ekema '_web.mp4' namin thiyenawa." -ForegroundColor Green
  Start-Process explorer.exe "/select,`"$last`""
}
