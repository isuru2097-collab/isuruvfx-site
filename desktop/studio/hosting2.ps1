# Isuru VFX - 2nd hosting (any cPanel / FTP web hosting, e.g. a Sri Lankan hosting company)
#   -setup        : enter FTP details (password is encrypted for this Windows user only)
#   -test         : check the connection
#   -upload <dir> : upload a built site (only changed files)
param([switch]$setup, [switch]$test, [string]$upload = '')
. (Join-Path $PSScriptRoot 'common.ps1')
$passFile = Join-Path $IV_CFG 'ftp-pass.txt'
$manFile  = Join-Path $IV_CFG 'ftp-manifest.json'
$H = IV-Hosting

if ($setup) {
  Write-Host ""
  Write-Host "  2nd HOSTING SETUP (FTP)" -ForegroundColor Cyan
  Write-Host "  Hosting company eken dena cPanel / FTP details type karanna. Hari nam Enter (current value eka thiyenawa)."
  Write-Host ""
  $v = Read-Host "  FTP host [$($H.ftp.host)]  (e.g. ftp.isuruvfx.com)"; if ($v) { $H.ftp.host = $v.Trim() -replace '^ftps?://','' }
  $v = Read-Host "  FTP username [$($H.ftp.user)]"; if ($v) { $H.ftp.user = $v.Trim() }
  $sp = Read-Host "  FTP password (type karanna, penne naha)" -AsSecureString
  if ($sp.Length -gt 0) { $sp | ConvertFrom-SecureString | Set-Content -Path $passFile }
  $v = Read-Host "  Website folder eka server eke [$($H.ftp.folder)]  (cPanel nam public_html)"; if ($v) { $H.ftp.folder = $v.Trim().Trim('/') }
  $v = Read-Host "  Secure FTP (FTPS) use karannada? Y/N [$(if($H.ftp.ssl){'Y'}else{'N'})]"; if ($v) { $H.ftp.ssl = ($v -match '^[Yy]') }
  $H.ftp.enabled = $true
  IV-SaveHosting $H
  Remove-Item $manFile -ErrorAction SilentlyContinue
  $test = $true
}

function Get-Cred {
  if (-not (Test-Path $passFile)) { throw 'FTP password eka naha. Tools -> 2nd hosting setup eka run karanna.' }
  $sec = Get-Content $passFile | ConvertTo-SecureString
  return New-Object System.Net.NetworkCredential($H.ftp.user, $sec)
}
$Global:FTPCRED = $null
function FtpUri($rel) {
  $segs = @($H.ftp.folder -split '/' | Where-Object { $_ }) + @($rel -split '/' | Where-Object { $_ })
  return 'ftp://' + $H.ftp.host + '/' + (($segs | ForEach-Object { [Uri]::EscapeDataString($_) }) -join '/')
}
function FtpReq($uri, $method) {
  $r = [Net.FtpWebRequest]::Create($uri); $r.Method = $method; $r.Credentials = $Global:FTPCRED
  $r.EnableSsl = [bool]$H.ftp.ssl; $r.UsePassive = $true; $r.UseBinary = $true; $r.KeepAlive = $false; $r.Timeout = 60000
  return $r
}
function FtpMkdir($rel) { try { $r = FtpReq (FtpUri $rel) ([Net.WebRequestMethods+Ftp]::MakeDirectory); $r.GetResponse().Close() } catch { } }
function FtpPut($local, $rel) {
  $r = FtpReq (FtpUri $rel) ([Net.WebRequestMethods+Ftp]::UploadFile)
  $r.ContentLength = (Get-Item $local).Length
  $s = $r.GetRequestStream(); $f = [IO.File]::OpenRead($local); try { $f.CopyTo($s) } finally { $f.Dispose(); $s.Dispose() }
  $r.GetResponse().Close()
}

if (-not $H.ftp.host) { throw '2nd hosting eka thama setup karala naha.' }
$Global:FTPCRED = Get-Cred

if ($test) {
  try {
    $r = FtpReq (FtpUri '') ([Net.WebRequestMethods+Ftp]::ListDirectory); $resp = $r.GetResponse(); $resp.Close()
    Write-Host "  FTP connection OK!  ($($H.ftp.host)/$($H.ftp.folder))" -ForegroundColor Green
    IV-Status 'ftp' ([ordered]@{ ok = $true; message = 'Connection OK'; host = $H.ftp.host })
  } catch {
    Write-Host "  FTP connect wenna bari una: $($_.Exception.Message)" -ForegroundColor Red
    if ($H.ftp.ssl) { Write-Host "  Tip: setup eka aye run karala FTPS = N dala try karanna." -ForegroundColor Yellow }
    IV-Status 'ftp' ([ordered]@{ ok = $false; message = $_.Exception.Message; host = $H.ftp.host })
  }
  if (-not $upload) { return }
}

if ($upload) {
  $man = @{}; $m0 = IV-ReadJson $manFile; if ($m0) { $m0.PSObject.Properties | ForEach-Object { $man[$_.Name] = $_.Value } }
  $base = (Resolve-Path $upload).Path.TrimEnd('\') + '\'
  $files = Get-ChildItem $upload -Recurse -File -Force | Where-Object { $_.Name -ne '_headers' }
  $dirs = @{}; $up = 0; $skip = 0
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($base.Length).Replace('\', '/')
    $hash = (Get-FileHash $f.FullName -Algorithm MD5).Hash
    if ($man[$rel] -eq $hash) { $skip++; continue }
    $d = Split-Path $rel -Parent
    if ($d) { $acc = ''; foreach ($p in ($d -replace '\\','/').Split('/')) { $acc = if ($acc) { "$acc/$p" } else { $p }; if (-not $dirs[$acc]) { FtpMkdir $acc; $dirs[$acc] = 1 } } }
    if (-not $Global:IV_QUIET) { Write-Host "     ^ $rel" -ForegroundColor DarkGray }
    FtpPut $f.FullName $rel
    $man[$rel] = $hash; $up++
    if ($up % 20 -eq 0) { IV-WriteJson $manFile $man }
  }
  IV-WriteJson $manFile $man
  Write-Host "     $up files upload una, $skip wenas wela naha." -ForegroundColor DarkGray
  IV-Status 'ftp' ([ordered]@{ ok = $true; message = "Uploaded $up, unchanged $skip"; host = $H.ftp.host })
}
