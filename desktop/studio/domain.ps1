# Isuru VFX - connect your own domain (e.g. isuruvfx.com) to the Netlify site, and check DNS / HTTPS.
#   (no switch) : connect domain on Netlify + show DNS records + check
#   -check      : only check DNS / HTTPS (quiet, used by Tools / Studio)
param([switch]$check, [switch]$quiet)
. (Join-Path $PSScriptRoot 'common.ps1')
$Global:IV_QUIET = [bool]$quiet
$cfg = IV-Netlify
if (-not $cfg) { IV-Say 'Netlify token eka naha. Mulinma "Publish Isuru VFX" ekaparak run karanna.' Red; exit 1 }
$site = "$($cfg.site)"; if ($site -notmatch '\.') { $site = "$site.netlify.app" }
$NH = @{ Authorization = "Bearer " + $cfg.token }
$api = "https://api.netlify.com/api/v1/sites/" + $cfg.site
$dom = IV-Domain
if (-not $dom -and -not $check) {
  $v = Read-Host "  Domain eka type karanna (e.g. isuruvfx.com)"
  $dom = ($v.Trim().ToLower() -replace '^https?://','' -replace '/.*$','' -replace '^www\.','')
  if ($dom) { $h = IV-Hosting; $h.domain = $dom; IV-SaveHosting $h }
}
if (-not $dom) { IV-Status 'domain' ([ordered]@{ domain = ''; netlify = $false; dnsOk = $false; https = $false; message = 'Domain eka thama dala naha.' }); IV-Say 'Domain eka thama dala naha.' Yellow; exit 0 }
$www = "www.$dom"
$st = [ordered]@{ domain = $dom; site = $site; netlify = $false; apexOk = $false; wwwOk = $false; dnsOk = $false; https = $false; apexSeen = ''; wwwSeen = ''; message = '' }

if (-not $check) {
  IV-Say ''
  IV-Say "1) Netlify site ekata $www + $dom add karanawa..." Yellow
  try {
    $body = @{ custom_domain = $www; domain_aliases = @($dom) } | ConvertTo-Json
    Invoke-RestMethod -Method Patch -Uri $api -Headers $NH -ContentType 'application/json' -Body $body | Out-Null
    IV-Say "   OK - Netlify eke domain eka set una." Green
  } catch { IV-Say "   Netlify eke domain set karanna bari una: $($_.Exception.Message)" Red; IV-Say "   (Domain eka wena Netlify account ekaka thiyenawa nam / token eka waradi nam mehema wenawa.)" Red }
}
try { $s = Invoke-RestMethod -Uri $api -Headers $NH; $st.netlify = ("$($s.custom_domain)" -eq $www) -or (@($s.domain_aliases) -contains $www) -or ("$($s.custom_domain)" -eq $dom) } catch { }

# DNS check (asks public DNS so it is not the old cached answer)
function Dns($name, $type) { try { return @(Resolve-DnsName -Name $name -Type $type -Server 8.8.8.8 -DnsOnly -ErrorAction Stop) } catch { return @() } }
$a = Dns $dom 'A' | Where-Object { $_.Type -eq 'A' } | ForEach-Object { $_.IPAddress }
$st.apexSeen = ($a -join ', ')
$st.apexOk = (@($a) -contains $IV_NETLIFY_IP)
$c = Dns $www 'CNAME' | Where-Object { $_.Type -eq 'CNAME' } | ForEach-Object { $_.NameHost }
if (-not $c) { $c = Dns $www 'A' | Where-Object { $_.Type -eq 'A' } | ForEach-Object { $_.IPAddress } }
$st.wwwSeen = ($c -join ', ')
$st.wwwOk = [bool](@($c) | Where-Object { $_ -match 'netlify\.app\.?$' -or $_ -eq $IV_NETLIFY_IP })
$st.dnsOk = $st.apexOk -and $st.wwwOk

if ($st.dnsOk) {
  try { Invoke-RestMethod -Method Post -Uri "$api/ssl" -Headers $NH | Out-Null } catch { }
  try { $r = Invoke-WebRequest -Uri "https://$www/" -UseBasicParsing -TimeoutSec 20 -Method Head; $st.https = ($r.StatusCode -lt 400) } catch { $st.https = $false }
}
$st.message = if ($st.https) { "LIVE!  https://$www" } elseif ($st.dnsOk) { 'DNS hari. HTTPS certificate eka hadenawa (minutes 10 - paya 24).' } else { 'DNS records thama hari naha (domain company eke records danna / paya 24 k yanna puluwan).' }
IV-Status 'domain' $st

if (-not $quiet) {
  Write-Host ""
  Write-Host "  ===========  DOMAIN COMPANY EKE DANNA ONE DNS RECORDS  ===========" -ForegroundColor Cyan
  Write-Host ""
  Write-Host "   Type    Host / Name    Value / Points to" -ForegroundColor White
  Write-Host "   ----    -----------    -----------------"
  Write-Host ("   A       @              $IV_NETLIFY_IP") -ForegroundColor $(if ($st.apexOk) { 'Green' } else { 'Yellow' })
  Write-Host ("   CNAME   www            $site") -ForegroundColor $(if ($st.wwwOk) { 'Green' } else { 'Yellow' })
  Write-Host ""
  Write-Host "   (Parana A / CNAME / 'parking' records @ saha www walata thiyenawa nam eewa delete karanna.)" -ForegroundColor DarkGray
  Write-Host ""
  Write-Host ("   Netlify  : " + $(if ($st.netlify) { 'OK' } else { 'NOT SET' })) -ForegroundColor $(if ($st.netlify) { 'Green' } else { 'Red' })
  Write-Host ("   $dom  -> " + $(if ($st.apexOk) { 'OK' } else { "waiting ($($st.apexSeen))" })) -ForegroundColor $(if ($st.apexOk) { 'Green' } else { 'Yellow' })
  Write-Host ("   $www  -> " + $(if ($st.wwwOk) { 'OK' } else { "waiting ($($st.wwwSeen))" })) -ForegroundColor $(if ($st.wwwOk) { 'Green' } else { 'Yellow' })
  Write-Host ("   HTTPS    : " + $(if ($st.https) { 'OK' } else { 'waiting' })) -ForegroundColor $(if ($st.https) { 'Green' } else { 'Yellow' })
  Write-Host ""
  Write-Host "   $($st.message)" -ForegroundColor $(if ($st.https) { 'Green' } else { 'Yellow' })
  Write-Host ""
  Write-Host "   Isuruvfx.netlify.app eka ain wenne naha - eketh site eka diganma wada karanawa." -ForegroundColor DarkGray
}
