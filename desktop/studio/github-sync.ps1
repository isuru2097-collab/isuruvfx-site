# Isuru VFX - two-way sync between this PC ("Claude web\website") and GitHub (phone Studio + GitHub Pages site)
#   -setup : enter GitHub username / repo / token (once), turn on GitHub Pages, first upload
#   -quiet : no window output (Task Scheduler / Studio launcher)
# Rules: a file changed only on one side is copied to the other side. If data.js changed on BOTH sides,
#        the newer one wins and the other is kept in backups\data-conflict-*.js. Nothing is ever deleted on the PC.
param([switch]$setup, [switch]$quiet)
$__st = Join-Path (Split-Path -Parent $PSScriptRoot) 'status'
if ($quiet) { try { Start-Transcript -Path (Join-Path $__st 'github-log.txt') -Force | Out-Null } catch {} }
trap { try { [IO.File]::WriteAllText((Join-Path $__st 'github-error.txt'), (Get-Date -Format o) + "`r`n" + ($_ | Out-String) + "`r`n" + $_.InvocationInfo.PositionMessage) } catch {}; break }
. (Join-Path $PSScriptRoot 'common.ps1')
$Global:IV_QUIET = [bool]$quiet
$cfgFile   = Join-Path $IV_CFG 'github.json'
$stateFile = Join-Path $IV_CFG 'github-state.json'
$lockFile  = Join-Path $IV_CFG 'github-sync.lock'

function Status($ok, $msg, $extra) { $o = [ordered]@{ ok = $ok; message = $msg }; if ($extra) { foreach ($k in $extra.Keys) { $o[$k] = $extra[$k] } }; IV-Status 'github' $o }

if ($setup) {
  $old = IV-ReadJson $cfgFile
  Write-Host ""
  Write-Host "  GITHUB SETUP (phone Studio + free GitHub Pages site)" -ForegroundColor Cyan
  Write-Host "  --------------------------------------------------"
  $o = Read-Host "  GitHub username [$(if($old){$old.owner})]"; if (-not $o -and $old) { $o = $old.owner }
  $r = Read-Host "  Repository name [$(if($old){$old.repo}else{'isuruvfx-site'})]"; if (-not $r) { $r = if ($old) { $old.repo } else { 'isuruvfx-site' } }
  Write-Host "  Token eka paste karanna (Right-click / Ctrl+V). Screen eke * witharak penawa." -ForegroundColor Gray
  $ss = Read-Host "  Access token (github_pat_...) - Enter = parana eka" -AsSecureString
  $t = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($ss)); if (-not $t -and $old) { $t = $old.token }
  if (-not $o -or -not $t) { Write-Host "  Username / token denna one. Aye [10] obanna." -ForegroundColor Red; exit 1 }
  $cfg = [pscustomobject]@{ owner = $o.Trim(); repo = $r.Trim(); token = "$t".Trim(); branch = 'main' }
  IV-WriteJson $cfgFile $cfg
  Remove-Item $stateFile -ErrorAction SilentlyContinue
}
$cfg = IV-ReadJson $cfgFile
if (-not $cfg) { Status $false 'GitHub thama setup karala naha (Tools -> GitHub setup).' $null; IV-Say 'GitHub setup karala naha. Tools -> [10] GitHub setup.' Yellow; exit 0 }

# one sync at a time
if (Test-Path $lockFile) { $age = (Get-Date) - (Get-Item $lockFile).LastWriteTime; if ($age.TotalMinutes -lt 20) { IV-Say 'Sync ekak dan wenawa.' Yellow; exit 0 } }
Set-Content $lockFile (Get-Date -Format o)
$API = "https://api.github.com/repos/$($cfg.owner)/$($cfg.repo)"
$GH = @{ Authorization = "Bearer $($cfg.token)"; Accept = 'application/vnd.github+json'; 'X-GitHub-Api-Version' = '2022-11-28'; 'User-Agent' = 'IsuruVFX-Studio' }
function Api($method, $path, $body) {
  $p = @{ Method = $method; Uri = ($API + $path); Headers = $GH; ContentType = 'application/json' }
  if ($body) { $p.Body = [Text.Encoding]::UTF8.GetBytes(($body | ConvertTo-Json -Depth 6 -Compress)) }
  return Invoke-RestMethod @p
}
$sha1 = [Security.Cryptography.SHA1]::Create()
function BlobSha([byte[]]$bytes) {
  $hdr = [Text.Encoding]::ASCII.GetBytes("blob $($bytes.Length)`0")
  $all = New-Object byte[] ($hdr.Length + $bytes.Length); [Array]::Copy($hdr, $all, $hdr.Length); [Array]::Copy($bytes, 0, $all, $hdr.Length, $bytes.Length)
  return (($sha1.ComputeHash($all) | ForEach-Object { $_.ToString('x2') }) -join '')
}

try {
  # ---------- remote ----------
  $repoInfo = Api GET '' $null
  if (-not $repoInfo.permissions.push) { throw 'Token ekata me repo ekata liyanna permission naha.' }
  $branch = if ($repoInfo.default_branch) { $repoInfo.default_branch } else { 'main' }
  $ref = $null; try { $ref = Api GET "/git/ref/heads/$branch" $null } catch {}
  if (-not $ref) { throw "Repo eka his. GitHub eke repo eka hadaddi 'Add a README file' tick karala aye hadanna." }
  $head = $ref.object.sha
  $headCommit = Api GET "/git/commits/$head" $null
  $tree = Api GET "/git/trees/$($headCommit.tree.sha)?recursive=1" $null
  $R = @{}; foreach ($t in $tree.tree) { if ($t.type -eq 'blob') { $R[$t.path] = $t.sha } }

  # ---------- local ----------
  $L = @{}; $LP = @{}
  $cacheFile = Join-Path $IV_CFG 'github-hash-cache.json'; $HC = @{}; $hc0 = IV-ReadJson $cacheFile; if ($hc0) { $hc0.PSObject.Properties | ForEach-Object { $HC[$_.Name] = $_.Value } }
  $base = (Resolve-Path $IV_WEB).Path.TrimEnd('\') + '\'
  Get-ChildItem $IV_WEB -Recurse -File -Force | Where-Object { $_.Name -ne 'desktop.ini' -and $_.Name -notlike '~*' } | ForEach-Object {
    $rel = 'website/' + $_.FullName.Substring($base.Length).Replace('\', '/')
    $sig = "$($_.Length)|$($_.LastWriteTimeUtc.Ticks)"; $c = $HC[$rel]
    if ($c -and $c.StartsWith($sig + '|')) { $L[$rel] = $c.Substring($sig.Length + 1) } else { $h = BlobSha ([IO.File]::ReadAllBytes($_.FullName)); $L[$rel] = $h; $HC[$rel] = "$sig|$h" }
    $LP[$rel] = $_.FullName
  }
  IV-WriteJson $cacheFile $HC
  # the phone app files + the GitHub Pages build recipe (always PC -> GitHub)
  $appFiles = @('studio.html','studio.css','studio-mobile.css','studio-theme.css','studio-ui.js','studio.js','gh.js','jszip.min.js','icon-192.png','icon-512.png','icon.png','manifest.webmanifest','sw.js')
  foreach ($f in $appFiles) { $fp = Join-Path $IV_STUDIO $f; if (Test-Path $fp) { $k = "studio/$f"; $L[$k] = BlobSha ([IO.File]::ReadAllBytes($fp)); $LP[$k] = $fp } }
  # full desktop Studio (scripts + tools) and the recovery installer -> GitHub only (not published on the website).
  # A new / formatted PC: run recovery\IsuruVFX-Studio-Setup.exe and it downloads everything from here.
  $sbase = (Resolve-Path $IV_STUDIO).Path.TrimEnd('\') + '\'
  Get-ChildItem $IV_STUDIO -Recurse -File -Force | Where-Object { $_.Name -ne 'desktop.ini' -and $_.Name -notlike '~*' -and $_.Length -lt 20MB } | ForEach-Object { $k = 'desktop/studio/' + $_.FullName.Substring($sbase.Length).Replace('\', '/'); $L[$k] = BlobSha ([IO.File]::ReadAllBytes($_.FullName)); $LP[$k] = $_.FullName }
  foreach ($f in @('Install Isuru VFX Studio.bat', 'README - Kiyawanna.txt')) { $fp = Join-Path $IV_BASE $f; if (Test-Path $fp) { $k = "desktop/$f"; $L[$k] = BlobSha ([IO.File]::ReadAllBytes($fp)); $LP[$k] = $fp } }
  $rdir = Join-Path $IV_BASE 'recovery'; if (Test-Path $rdir) { Get-ChildItem $rdir -File | Where-Object { $_.Length -lt 40MB } | ForEach-Object { $k = "recovery/$($_.Name)"; $L[$k] = BlobSha ([IO.File]::ReadAllBytes($_.FullName)); $LP[$k] = $_.FullName } }
  $wf = Join-Path $IV_STUDIO 'pages-workflow.yml'; if (Test-Path $wf) { $k = '.github/workflows/pages.yml'; $L[$k] = BlobSha ([IO.File]::ReadAllBytes($wf)); $LP[$k] = $wf }

  $S = @{}; $s0 = IV-ReadJson $stateFile; if ($s0) { $s0.PSObject.Properties | ForEach-Object { $S[$_.Name] = $_.Value } }
  $up = New-Object System.Collections.ArrayList; $down = New-Object System.Collections.ArrayList
  $keys = @($L.Keys) + @($R.Keys) | Where-Object { $_ -like 'website/*' -or $_ -like 'studio/*' -or $_ -like '.github/*' -or $_ -like 'desktop/*' -or $_ -like 'recovery/*' } | Sort-Object -Unique
  foreach ($p in $keys) {
    $lv = $L[$p]; $rv = $R[$p]; $bv = $S[$p]
    $oneWay = ($p -like 'studio/*' -or $p -like '.github/*' -or $p -like 'desktop/*' -or $p -like 'recovery/*')
    if ($lv -and $lv -eq $rv) { $S[$p] = $lv; continue }
    if ($oneWay) { if ($lv) { [void]$up.Add($p) }; continue }
    if ($lv -and -not $rv) { if ($bv -and $lv -eq $bv) { $S.Remove($p) } else { [void]$up.Add($p) }; continue }      # removed on phone -> leave PC copy
    if ($rv -and -not $lv) { if ($bv -and $rv -eq $bv) { } else { [void]$down.Add($p) }; continue }                   # removed on PC -> leave GitHub copy
    if ($lv -eq $bv) { [void]$down.Add($p); continue }
    if ($rv -eq $bv) { [void]$up.Add($p); continue }
    # changed on both sides
    if ($p -eq 'website/data.js') {
      $rc = $null; try { $rc = @(Api GET "/commits?path=website/data.js&sha=$branch&per_page=1" $null)[0] } catch {}
      $rTime = if ($rc) { [datetime]$rc.commit.committer.date } else { Get-Date '2000-01-01' }
      $lTime = (Get-Item $LP[$p]).LastWriteTimeUtc
      $bk = Join-Path $IV_BASE ('backups\data-conflict-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
      if ($rTime.ToUniversalTime() -gt $lTime) { Copy-Item $LP[$p] "$bk-pc.js"; [void]$down.Add($p) } else { [void]$up.Add($p); $script:conflictKeepRemote = "$bk-phone.js" }
    } else { [void]$up.Add($p) }
  }

  # ---------- GitHub -> PC ----------
  foreach ($p in $down) {
    $bl = Api GET "/git/blobs/$($R[$p])" $null
    $bytes = [Convert]::FromBase64String(($bl.content -replace '\s', ''))
    $dest = Join-Path $IV_BASE ($p.Replace('/', '\'))
    New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
    if ($p -eq 'website/data.js' -and (Test-Path $dest)) { Copy-Item $dest (Join-Path $IV_BASE ('backups\data-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '-beforephone.js')) }
    [IO.File]::WriteAllBytes($dest, $bytes); $S[$p] = $R[$p]
    IV-Say "  v $p" DarkGray
  }
  if ($script:conflictKeepRemote -and $R['website/data.js']) { try { $bl = Api GET "/git/blobs/$($R['website/data.js'])" $null; [IO.File]::WriteAllBytes($script:conflictKeepRemote, [Convert]::FromBase64String(($bl.content -replace '\s', ''))) } catch {} }

  # ---------- GitHub Pages on (before the first upload, so the build can publish) ----------
  if ($setup -or -not $s0) { try { Api POST '/pages' @{ build_type = 'workflow' } | Out-Null } catch { try { Api PUT '/pages' @{ build_type = 'workflow' } | Out-Null } catch {} } }

  # ---------- PC -> GitHub (one commit) ----------
  if ($up.Count) {
    $entries = @(); $i = 0
    foreach ($p in $up) {
      $i++; IV-Say "  ^ ($i/$($up.Count)) $p" DarkGray
      $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($LP[$p]))
      $bl = Api POST '/git/blobs' @{ content = $b64; encoding = 'base64' }
      $entries += @{ path = $p; mode = '100644'; type = 'blob'; sha = $bl.sha }
    }
    $nt = Api POST '/git/trees' @{ base_tree = $headCommit.tree.sha; tree = $entries }
    $nc = Api POST '/git/commits' @{ message = "Update from PC Studio ($($up.Count) files)"; tree = $nt.sha; parents = @($head) }
    Api PATCH "/git/refs/heads/$branch" @{ sha = $nc.sha } | Out-Null
    foreach ($p in $up) { $S[$p] = $L[$p] }
  }

  # ---------- GitHub Pages on (first time) ----------

  IV-WriteJson $stateFile $S
  $site = "https://$($cfg.owner.ToLower()).github.io/$($cfg.repo)/"
  Status $true "OK - up $($up.Count), down $($down.Count)" @{ up = $up.Count; down = $down.Count; site = $site; studio = $site + 'studio/studio.html' }
  IV-Say "GitHub sync OK  (PC->GitHub: $($up.Count), GitHub->PC: $($down.Count))" Green
  if ($setup) { IV-Say ''; IV-Say "Site eka  : $site" Cyan; IV-Say "Phone app : $($site)studio/studio.html" Cyan; IV-Say '(Palaweni parata online wenna minutes 2-3 k yanawa.)' Gray }
}
catch {
  $code = $null; try { $code = [int]$_.Exception.Response.StatusCode } catch {}
  $m = if ($code -eq 401) { 'Token eka waradi / expire wela. Tools -> GitHub setup aye karanna.' } elseif ($code -eq 404) { 'Repo eka hoyaganna bari una (username / repo nama check karanna, token eke me repo eka tick karala da?).' } else { $_.Exception.Message }
  Status $false $m $null
  IV-Say "GitHub sync failed: $m" Red
  IV-Say ("(line " + $_.InvocationInfo.ScriptLineNumber + ")") DarkGray
}
finally { Remove-Item $lockFile -ErrorAction SilentlyContinue }
