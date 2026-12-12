# Isuru VFX - Publish website  (Netlify always  +  2nd hosting if set up)  then auto backup
$A0 = @($args)
. (Join-Path $PSScriptRoot 'common.ps1')
$only = ''; if ($A0 -contains '-netlify') { $only = 'netlify' }; if ($A0 -contains '-ftp') { $only = 'ftp' }
$cfgFile = Join-Path $IV_CFG 'netlify.json'
if ($A0 -contains '-reset') { Remove-Item $cfgFile -ErrorAction SilentlyContinue }
$cfg = IV-Netlify
if (-not $cfg -and $only -ne 'ftp') {
  Write-Host ""
  Write-Host "  Netlify settings (eka parak witharai)" -ForegroundColor Cyan
  Write-Host "  ----------------------------------------"
  $tok  = Read-Host "  Netlify access token eka paste karala Enter karanna (nfp_...)"
  $site = Read-Host "  Site name eka type karanna (e.g. isuruvfx.netlify.app)"
  $cfg = [pscustomobject]@{ token = $tok.Trim(); site = $site.Trim() }
  IV-WriteJson $cfgFile $cfg
}
if (-not (Test-Path (Join-Path $IV_WEB 'index.html'))) { Write-Host "  website folder eka hoyaganna bari una: $IV_WEB" -ForegroundColor Red; exit 1 }
$H = IV-Hosting
$doFtp = ($only -ne 'netlify') -and $H.ftp.enabled -and $H.ftp.host
$res = [ordered]@{ netlify = ''; ftp = ''; url = (IV-SiteUrl) }

Write-Host ""
Write-Host "  1) Website eka publish karanna ready karanawa (SEO + speed files)..." -ForegroundColor Yellow
$build = IV-Build $doFtp
try {
  if ($only -ne 'ftp') {
    $zip = Join-Path $env:TEMP ("isuruvfx-" + (Get-Date -Format 'yyyyMMddHHmmss') + ".zip")
    $count = IV-Zip $build $zip '^\.htaccess$' $null
    $mb = [math]::Round((Get-Item $zip).Length / 1MB, 2)
    Write-Host "  2) Netlify ekata upload karanawa ($count files, $mb MB)..." -ForegroundColor Yellow
    $NH = @{ Authorization = "Bearer " + $cfg.token }
    # keep the Academy registration form working (form detection ON)
    try { Invoke-RestMethod -Method Patch -Uri ("https://api.netlify.com/api/v1/sites/" + $cfg.site) -Headers $NH -ContentType 'application/json' -Body '{"processing_settings":{"ignore_html_forms":false}}' | Out-Null } catch { }
    try {
      $r = Invoke-RestMethod -Method Post -Uri ("https://api.netlify.com/api/v1/sites/" + $cfg.site + "/deploys") -Headers $NH -ContentType 'application/zip' -InFile $zip
      $u = if ($r.ssl_url) { $r.ssl_url } else { "https://" + $cfg.site }
      Write-Host "     NETLIFY: PUBLISHED  $u" -ForegroundColor Green
      $res.netlify = 'ok'
      Set-Content -Path (Join-Path $IV_CFG 'last-publish.txt') -Value (Get-Date -Format 'yyyy-MM-dd HH:mm')
    } catch {
      $code = $null; try { $code = [int]$_.Exception.Response.StatusCode } catch {}
      $body = ''; try { $sr = New-Object IO.StreamReader($_.Exception.Response.GetResponseStream()); $body = $sr.ReadToEnd() } catch {}
      if (-not $body -and $_.ErrorDetails) { $body = "$($_.ErrorDetails.Message)" }
      Write-Host "     Netlify publish failed: $($_.Exception.Message)" -ForegroundColor Red
      if ($body) { Write-Host "     Netlify kiyana hethuwa: $body" -ForegroundColor Red }
      if ($code -eq 401) { Write-Host "     Token eka waradi. Aye try karaddi aluth token eka denna." -ForegroundColor Red; Remove-Item $cfgFile -ErrorAction SilentlyContinue }
      elseif ($code -eq 404) { Write-Host "     Site name eka waradi. Aye try karaddi hari nama denna." -ForegroundColor Red; Remove-Item $cfgFile -ErrorAction SilentlyContinue }
      elseif ($code -eq 403 -or $body -match 'credit') { Write-Host "     Netlify free credits iwara wela wage (free plan eke deploy ekakata credits 15k yanawa)." -ForegroundColor Yellow; Write-Host "     app.netlify.com -> Team -> Usage & billing eka balanna. Site eka online thiyenawa, aluth update witharai block." -ForegroundColor Yellow }
      else { Write-Host "     Internet connection eka check karala aye try karanna." -ForegroundColor Red }
      $res.netlify = 'error: ' + $_.Exception.Message
    } finally { Remove-Item $zip -ErrorAction SilentlyContinue }
  }
  if ($doFtp) {
    Write-Host "  3) 2nd hosting ($($H.ftp.host)) ekata upload karanawa..." -ForegroundColor Yellow
    try { & (Join-Path $PSScriptRoot 'hosting2.ps1') -upload $build; $res.ftp = 'ok'; Write-Host "     2nd HOSTING: PUBLISHED" -ForegroundColor Green }
    catch { $res.ftp = 'error: ' + $_.Exception.Message; Write-Host "     2nd hosting upload failed: $($_.Exception.Message)" -ForegroundColor Red }
  }
} finally { Remove-Item $build -Recurse -Force -ErrorAction SilentlyContinue }
IV-Status 'publish' $res

Write-Host "  4) Backup eka save karanawa..." -ForegroundColor Yellow
try { & (Join-Path $PSScriptRoot 'backup.ps1') -fromPublish } catch { Write-Host "     Backup failed: $($_.Exception.Message)" -ForegroundColor Red }
if ($res.netlify -eq 'ok' -or $res.ftp -eq 'ok') { Write-Host ""; Write-Host "  HARI! Site eka online update una:  $($res.url)" -ForegroundColor Green; $open = $res.url; $ds = IV-ReadJson (Join-Path $IV_STATUS 'domain.json'); if ((IV-Domain) -and -not ($ds -and $ds.dnsOk)) { $n = IV-Netlify; if ($n) { $s = "$($n.site)"; if ($s -notmatch '\.') { $s = "$s.netlify.app" }; $open = "https://$s" } }; Start-Process $open }
