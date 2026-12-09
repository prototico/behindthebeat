# Lê a mídia que está tocando no Windows (Spotify, YouTube Music no navegador, SoundCloud, etc.)
# e imprime uma linha JSON a cada 250 ms.
#
# Robustez:
#  - escolhe a sessão que está TOCANDO (e não só a "atual", que pode ser um player pausado em segundo plano);
#  - nunca imprime NaN/Infinity (JSON inválido derrubava a leitura de algumas faixas);
#  - um erro em uma leitura não derruba as outras e é informado no campo "error".
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)   # UTF-8 sem BOM
$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]

$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function Await($op, $type) {
  $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op))
  $t.Wait(-1) | Out-Null
  $t.Result
}

$mgrType = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]
$propType = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties]
$mgr = Await ($mgrType::RequestAsync()) $mgrType

function Emit($obj) {
  [Console]::Out.WriteLine(($obj | ConvertTo-Json -Compress -Depth 4))
  [Console]::Out.Flush()
}

function Num($x) {
  try {
    $d = [double]$x
    if ([double]::IsNaN($d) -or [double]::IsInfinity($d)) { return 0.0 }
    return $d
  } catch { return 0.0 }
}
function Str($x) { if ($null -eq $x) { return '' } else { return [string]$x } }

function StatusOf($s) {
  try { return (Str $s.GetPlaybackInfo().PlaybackStatus) } catch { return '' }
}

# Lê tudo de UMA sessão; cada campo é lido separadamente
function Describe($s) {
  $o = @{ app = ''; status = ''; title = ''; artist = ''; album = ''; position = 0.0; duration = 0.0; err = '' }
  try { $o.app = Str $s.SourceAppUserModelId } catch {}
  $o.status = StatusOf $s
  try {
    $p = Await ($s.TryGetMediaPropertiesAsync()) $propType
    $o.title = Str $p.Title
    $o.artist = Str $p.Artist
    $o.album = Str $p.AlbumTitle
  } catch { $o.err = $_.Exception.Message }
  try {
    $tl = $s.GetTimelineProperties()
    $dur = (Num $tl.EndTime.TotalSeconds) - (Num $tl.StartTime.TotalSeconds)
    if ($dur -lt 0) { $dur = 0.0 }
    $pos = Num $tl.Position.TotalSeconds
    # compensa o tempo desde a última atualização da posição (evita atraso)
    if ($o.status -eq 'Playing' -and $tl.LastUpdatedTime.Year -gt 2000) {
      $delta = ([DateTimeOffset]::UtcNow - $tl.LastUpdatedTime).TotalSeconds
      if ($delta -gt 0 -and $delta -lt 36000) { $pos += $delta }
    }
    if ($dur -gt 0 -and $pos -gt $dur) { $pos = $dur }
    $o.position = [math]::Round((Num $pos), 3)
    $o.duration = [math]::Round((Num $dur), 3)
  } catch { if (-not $o.err) { $o.err = $_.Exception.Message } }
  return $o
}

while ($true) {
  try {
    $cur = $null
    try { $cur = $mgr.GetCurrentSession() } catch {}
    $all = @()
    try { $all = @($mgr.GetSessions()) } catch {}

    # lista simples (app + estado) para diagnóstico
    $list = @()
    foreach ($x in $all) {
      $list += ("{0} [{1}]" -f (Str $x.SourceAppUserModelId), (StatusOf $x))
    }

    # escolhe a sessão: a atual se estiver tocando; senão a primeira que estiver tocando; senão a atual
    $chosen = $null
    if ($null -ne $cur -and (StatusOf $cur) -eq 'Playing') { $chosen = $cur }
    if ($null -eq $chosen) {
      foreach ($x in $all) { if ((StatusOf $x) -eq 'Playing') { $chosen = $x; break } }
    }
    if ($null -eq $chosen) { $chosen = $cur }
    if ($null -eq $chosen -and $all.Count -gt 0) { $chosen = $all[0] }

    if ($null -eq $chosen) {
      Emit @{ active = $false; sessions = $list }
    } else {
      $d = Describe $chosen
      Emit @{
        active   = $true
        title    = $d.title
        artist   = $d.artist
        album    = $d.album
        playing  = ($d.status -eq 'Playing')
        position = $d.position
        duration = $d.duration
        app      = $d.app
        error    = $d.err
        sessions = $list
      }
    }
  } catch {
    Emit @{ active = $false; error = $_.Exception.Message }
  }
  Start-Sleep -Milliseconds 250
}
