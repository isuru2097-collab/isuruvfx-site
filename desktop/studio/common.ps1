# Isuru VFX - shared helpers for the PowerShell tools (publish, domain, backup, hosting)
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$Global:IV_STUDIO = $PSScriptRoot
$Global:IV_BASE   = Split-Path -Parent $PSScriptRoot
$Global:IV_WEB    = Join-Path $IV_BASE 'website'
$Global:IV_STATUS = Join-Path $IV_BASE 'status'
$Global:IV_CFG    = Join-Path $env:APPDATA 'IsuruVFXStudio'
New-Item -ItemType Directory -Force -Path $IV_CFG, $IV_STATUS | Out-Null
$Global:IV_UTF8   = New-Object System.Text.UTF8Encoding($false)
$Global:IV_NETLIFY_IP = '75.2.60.5'

function IV-Say($m, $c = 'Gray') { if (-not $Global:IV_QUIET) { Write-Host "  $m" -ForegroundColor $c } }
function IV-ReadJson($p) { if (Test-Path $p) { try { return ([IO.File]::ReadAllText($p, [Text.Encoding]::UTF8).TrimStart([char]0xFEFF) | ConvertFrom-Json) } catch {} } return $null }
function IV-WriteJson($p, $o) { [IO.File]::WriteAllText($p, ($o | ConvertTo-Json -Depth 8), $IV_UTF8) }
function IV-Status($name, $o) { $o['time'] = (Get-Date -Format 'yyyy-MM-ddTHH:mm:ss'); IV-WriteJson (Join-Path $IV_STATUS ($name + '.json')) $o }

# hosting.json (in "Claude web") - domain, 2nd hosting, backup folder. Studio edits this file too.
function IV-Hosting {
  $h = IV-ReadJson (Join-Path $IV_BASE 'hosting.json')
  if (-not $h) { $h = [pscustomobject]@{} }
  foreach ($k in 'domain','backupFolder') { if (-not ($h.PSObject.Properties.Name -contains $k)) { $h | Add-Member -NotePropertyName $k -NotePropertyValue '' } }
  if (-not ($h.PSObject.Properties.Name -contains 'ftp') -or -not $h.ftp) { $h | Add-Member -Force -NotePropertyName ftp -NotePropertyValue ([pscustomobject]@{ enabled = $false; host = ''; user = ''; folder = 'public_html'; ssl = $true }) }
  $defs = @{ enabled = $false; host = ''; user = ''; folder = 'public_html'; ssl = $true }
  foreach ($k in $defs.Keys) { if (-not ($h.ftp.PSObject.Properties.Name -contains $k)) { $h.ftp | Add-Member -NotePropertyName $k -NotePropertyValue $defs[$k] } }
  return $h
}
function IV-SaveHosting($h) { IV-WriteJson (Join-Path $IV_BASE 'hosting.json') $h }

function IV-Netlify { IV-ReadJson (Join-Path $IV_CFG 'netlify.json') }
function IV-Domain { $d = "$((IV-Hosting).domain)".Trim().ToLower() -replace '^https?://','' -replace '/.*$','' -replace '^www\.',''; return $d }
function IV-SiteUrl {
  $d = IV-Domain
  if ($d) { return "https://www.$d" }
  $n = IV-Netlify; if ($n -and $n.site) { $s = "$($n.site)"; if ($s -notmatch '\.') { $s = "$s.netlify.app" }; return "https://$s" }
  return 'https://isuruvfx.netlify.app'
}
function IV-SiteData {
  $t = [IO.File]::ReadAllText((Join-Path $IV_WEB 'data.js'), [Text.Encoding]::UTF8)
  $i = $t.IndexOf('{'); $j = $t.LastIndexOf('}')
  return ($t.Substring($i, $j - $i + 1) | ConvertFrom-Json)
}

# Build a publish-ready copy of the website (adds SEO + speed files). Local website folder is NOT changed.
function IV-Build($forFtp) {
  $out = Join-Path $env:TEMP ('isuruvfx-build-' + (Get-Date -Format 'yyyyMMddHHmmss'))
  New-Item -ItemType Directory -Force -Path $out | Out-Null
  Copy-Item -Path (Join-Path $IV_WEB '*') -Destination $out -Recurse -Force
  $url = IV-SiteUrl
  $S = $null; try { $S = IV-SiteData } catch {}
  $og = "$url/assets/icon.png"
  if ($S -and $S.covers) { $c = @($S.covers | Where-Object { $_.src -and $_.src -notmatch '\.(mp4|webm|mov|m4v)$' }) | Select-Object -First 1; if ($c) { $og = "$url/$($c.src)" } }
  foreach ($f in Get-ChildItem $out -Filter *.html) {
    $t = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8)
    $page = if ($f.Name -eq 'index.html') { "$url/" } else { "$url/$($f.Name)" }
    $t = $t.Replace('__PAGEURL__', $page).Replace('__OGIMAGE__', $og).Replace('__SITEURL__', $url).Replace('https://isuru2097-collab.github.io/isuruvfx-site/', "$url/")
    [IO.File]::WriteAllText($f.FullName, $t, $IV_UTF8)
  }
  $pages = @("$url/", "$url/work.html", "$url/stills.html", "$url/fineart.html", "$url/vfx.html", "$url/graphics.html", "$url/photography.html", "$url/about.html")
  if ($S -and $S.academy -and $S.academy.visible) { $pages += "$url/academy.html" }
  $today = Get-Date -Format 'yyyy-MM-dd'
  $sm = '<?xml version="1.0" encoding="UTF-8"?>' + "`n" + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "`n"
  foreach ($p in $pages) { $sm += "  <url><loc>$p</loc><lastmod>$today</lastmod></url>`n" }
  $sm += '</urlset>'
  [IO.File]::WriteAllText((Join-Path $out 'sitemap.xml'), $sm, $IV_UTF8)
  [IO.File]::WriteAllText((Join-Path $out 'robots.txt'), "User-agent: *`nAllow: /`nSitemap: $url/sitemap.xml`n", $IV_UTF8)
  # Netlify: fast caching (media file names never change; data.js always fresh)
  $hd = "/media/*`n  Cache-Control: public, max-age=31536000, immutable`n/assets/*`n  Cache-Control: public, max-age=604800`n/data.js`n  Cache-Control: no-cache`n/*`n  X-Content-Type-Options: nosniff`n  Referrer-Policy: strict-origin-when-cross-origin`n"
  [IO.File]::WriteAllText((Join-Path $out '_headers'), $hd, $IV_UTF8)
  if ($forFtp) {
    $ht = @"
# Isuru VFX - Apache hosting settings
Options -Indexes
DirectoryIndex index.html
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteRule ^(.*)$ https://%{HTTP_HOST}/`$1 [R=301,L]
</IfModule>
<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType image/webp "access plus 1 year"
ExpiresByType image/jpeg "access plus 1 year"
ExpiresByType image/png "access plus 1 month"
ExpiresByType video/mp4 "access plus 1 year"
ExpiresByType text/css "access plus 1 week"
ExpiresByType application/javascript "access plus 1 week"
</IfModule>
<Files "data.js">
Header set Cache-Control "no-cache"
</Files>
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript image/svg+xml
</IfModule>
"@
    [IO.File]::WriteAllText((Join-Path $out '.htaccess'), $ht, $IV_UTF8)
  }
  return $out
}

# ZIP a folder with forward-slash paths (media already compressed -> stored, faster)
function IV-Zip($srcDir, $zipPath, $excludeRegex, $extra) {
  if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
  $fs = [IO.File]::Open($zipPath, [IO.FileMode]::Create)
  $za = New-Object IO.Compression.ZipArchive($fs, [IO.Compression.ZipArchiveMode]::Create)
  $base = (Resolve-Path $srcDir).Path.TrimEnd('\') + '\'
  $n = 0
  Get-ChildItem -Path $srcDir -Recurse -File -Force | ForEach-Object {
    $rel = $_.FullName.Substring($base.Length).Replace('\', '/')
    if ($excludeRegex -and $rel -match $excludeRegex) { return }
    $lvl = if ($_.Extension -match '^\.(mp4|webm|mov|m4v|webp|jpe?g|png|zip|otf|ico)$') { [IO.Compression.CompressionLevel]::NoCompression } else { [IO.Compression.CompressionLevel]::Optimal }
    try { [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($za, $_.FullName, $rel, $lvl); $n++ } catch { IV-Say "skip (in use): $rel" DarkGray }
  }
  if ($extra) { foreach ($k in $extra.Keys) { $e = $za.CreateEntry($k); $w = New-Object IO.StreamWriter($e.Open(), $IV_UTF8); $w.Write($extra[$k]); $w.Dispose(); $n++ } }
  $za.Dispose(); $fs.Dispose()
  return $n
}
