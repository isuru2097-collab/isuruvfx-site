# Isuru VFX - download Academy registrations (Netlify Forms) into  "Claude web\registrations"
# Runs automatically every 5 minutes (Windows Task Scheduler) - set up by Install Isuru VFX Studio.bat
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$quiet  = $args -contains '-quiet'
$cfgFile = Join-Path $env:APPDATA 'IsuruVFXStudio\netlify.json'
$base   = Split-Path -Parent $PSScriptRoot
$out    = Join-Path $base 'registrations'
$slips  = Join-Path $out 'slips'
New-Item -ItemType Directory -Force -Path $slips | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Say($m,$c='Gray'){ if(-not $quiet){ Write-Host "  $m" -ForegroundColor $c } }
function WriteStatus($ok,$msg,$n){
  $o = [ordered]@{ ok=$ok; message=$msg; count=$n; time=(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss') }
  [IO.File]::WriteAllText((Join-Path $out 'last-sync.json'), ($o | ConvertTo-Json -Compress), $utf8)
}
if (-not (Test-Path $cfgFile)) { WriteStatus $false 'Netlify token eka naha. Mulinma "Publish Isuru VFX" ekaparak run karanna.' 0; Say 'Netlify token eka naha. Mulinma Publish Isuru VFX run karanna.' Red; exit 1 }
$cfg = Get-Content $cfgFile -Raw | ConvertFrom-Json
$H = @{ Authorization = "Bearer " + $cfg.token }
$api = 'https://api.netlify.com/api/v1'
try {
  $forms = @(Invoke-RestMethod -Uri "$api/sites/$($cfg.site)/forms" -Headers $H | ForEach-Object { $_ })
  $form = $forms | Where-Object { $_.name -eq 'academy-register' } | Select-Object -First 1
  if (-not $form) {
    WriteStatus $true 'Form eka thama Netlify eke naha (Publish karala form detection on karanna).' 0
    [IO.File]::WriteAllText((Join-Path $out 'registrations.json'), '[]', $utf8)
    Say 'academy-register form eka Netlify eke thama naha. Publish karanna.' Yellow; exit 0
  }
  $all = @(); $page = 1
  do {
    $batch = @(Invoke-RestMethod -Uri "$api/forms/$($form.id)/submissions?per_page=100&page=$page" -Headers $H | ForEach-Object { $_ })
    $all += $batch; $page++
  } while ($batch.Count -eq 100 -and $page -lt 50)
  $items = @()
  foreach ($s in $all) {
    $d = $s.data
    $slipFile = ''
    $sv = $d.slip
    $surl = $null; $sname = 'slip.jpg'
    if ($sv -is [string]) { $surl = $sv } elseif ($sv) { $surl = $sv.url; if ($sv.filename) { $sname = $sv.filename } }
    if ($surl) {
      $ext = [IO.Path]::GetExtension(($sname -split '\?')[0]); if (-not $ext) { $ext = '.jpg' }
      $local = Join-Path $slips ($s.id + $ext.ToLower())
      if (-not (Test-Path $local)) { try { Invoke-WebRequest -Uri $surl -OutFile $local -UseBasicParsing } catch { } }
      if (Test-Path $local) { $slipFile = 'slips/' + (Split-Path $local -Leaf) }
    }
    $items += [ordered]@{
      id = $s.id; number = $s.number; created = $s.created_at
      course = "$($d.course)"; name = "$($d.name)"; address = "$($d.address)"
      phone = "$($d.phone)"; whatsapp = "$($d.whatsapp)"; email = "$($d.email)"; nic = "$($d.nic)"
      payref = "$($d.payref)"; message = "$($d.message)"; slip = $slipFile
    }
  }
  $json = '[' + (($items | ForEach-Object { $_ | ConvertTo-Json -Compress -Depth 4 }) -join ',') + ']'
  [IO.File]::WriteAllText((Join-Path $out 'registrations.json'), $json, $utf8)
  WriteStatus $true 'OK' $items.Count
  Say "Registrations $($items.Count) download una." Green
}
catch {
  $code = $null; try { $code = [int]$_.Exception.Response.StatusCode } catch {}
  $m = if ($code -eq 401) { 'Netlify token eka waradi / expire wela. Publish Isuru VFX aye run karala aluth token eka denna.' } else { 'Internet / Netlify error: ' + $_.Exception.Message }
  WriteStatus $false $m 0
  Say $m Red; exit 1
}
