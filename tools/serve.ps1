$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$port = 8765

function Get-LanIps {
  $ips = @()
  Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | ForEach-Object {
    if ($_.IPAddress -and $_.IPAddress -notlike "127.*" -and $_.PrefixOrigin -ne "WellKnown") {
      $ips += $_.IPAddress
    }
  }
  if (-not $ips.Count) {
    [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) | ForEach-Object {
      if ($_.AddressFamily -eq "InterNetwork" -and $_.IPAddressToString -notlike "127.*") {
        $ips += $_.IPAddressToString
      }
    }
  }
  return $ips
}

$script = {
  param($client, $root, $ips, $port)
  try {
    $stream = $client.GetStream()
    $stream.ReadTimeout = 8000
    $reader = New-Object System.IO.StreamReader($stream, [Text.Encoding]::ASCII, $false, 1024, $true)
    $line = $reader.ReadLine()
    if (-not $line) { $client.Close(); return }
    while ($true) {
      $h = $reader.ReadLine()
      if ($null -eq $h -or $h -eq "") { break }
    }
    $pathPart = "/"
    if ($line -match '^GET\s+(\S+)') { $pathPart = $Matches[1] }
    $pathPart = ($pathPart -split '\?')[0]
    $rel = [Uri]::UnescapeDataString($pathPart)
    $code = 200
    $type = "application/octet-stream"
    $body = $null
    if ($rel -eq "/__lan") {
      $type = "application/json; charset=utf-8"
      $body = [Text.Encoding]::UTF8.GetBytes((@{ port = $port; ips = @($ips) } | ConvertTo-Json -Compress))
    } else {
      if ($rel -eq "/") { $rel = "/index.html" }
      $relFs = $rel.TrimStart("/") -replace "/", [IO.Path]::DirectorySeparatorChar
      $full = [IO.Path]::GetFullPath((Join-Path $root $relFs))
      $rootFull = [IO.Path]::GetFullPath($root)
      if (-not $rootFull.EndsWith([IO.Path]::DirectorySeparatorChar)) { $rootFull += [IO.Path]::DirectorySeparatorChar }
      if ($full -ne $rootFull.TrimEnd([IO.Path]::DirectorySeparatorChar) -and -not $full.StartsWith($rootFull)) {
        $code = 403
        $body = [Text.Encoding]::ASCII.GetBytes("403")
      } elseif (-not (Test-Path -LiteralPath $full -PathType Leaf)) {
        $code = 404
        $body = [Text.Encoding]::ASCII.GetBytes("404")
      } else {
        $body = [IO.File]::ReadAllBytes($full)
        switch ([IO.Path]::GetExtension($full).ToLower()) {
          ".html" { $type = "text/html; charset=utf-8" }
          ".css" { $type = "text/css; charset=utf-8" }
          ".js" { $type = "text/javascript; charset=utf-8" }
          ".png" { $type = "image/png" }
          ".jpg" { $type = "image/jpeg" }
          ".jpeg" { $type = "image/jpeg" }
          ".gif" { $type = "image/gif" }
          ".webp" { $type = "image/webp" }
          ".svg" { $type = "image/svg+xml" }
          ".txt" { $type = "text/plain; charset=utf-8" }
          ".json" { $type = "application/json; charset=utf-8" }
          ".webmanifest" { $type = "application/manifest+json; charset=utf-8" }
        }
      }
    }
    $status = "200 OK"
    if ($code -eq 404) { $status = "404 Not Found" }
    if ($code -eq 403) { $status = "403 Forbidden" }
    $head = "HTTP/1.1 $status`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nConnection: close`r`nCache-Control: no-cache`r`n`r`n"
    $hb = [Text.Encoding]::ASCII.GetBytes($head)
    $stream.Write($hb, 0, $hb.Length)
    $stream.Write($body, 0, $body.Length)
    $stream.Flush()
  } catch {
  } finally {
    try { $client.Close() } catch {}
  }
}

$ips = @(Get-LanIps)
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $port)
$listener.Start()
Write-Host "本机打开  http://localhost:$port/"
foreach ($ip in $ips) { Write-Host "手机打开  http://${ip}:$port/" }
Write-Host "按 Ctrl+C 停止"
$pool = [RunspaceFactory]::CreateRunspacePool(1, 8)
$pool.Open()
try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    $ps = [PowerShell]::Create()
    $ps.RunspacePool = $pool
    [void]$ps.AddScript($script).AddArgument($client).AddArgument($root).AddArgument($ips).AddArgument($port)
    [void]$ps.BeginInvoke()
  }
} finally {
  $listener.Stop()
  $pool.Close()
}
