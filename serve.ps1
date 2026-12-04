$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8765
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "AIGP Learning Studio serving at http://localhost:$port/index.html"
$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".mp3"  = "audio/mpeg"
  ".pdf"  = "application/pdf"
}
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $reqPath = $ctx.Request.Url.AbsolutePath.TrimStart("/")
      if ([string]::IsNullOrWhiteSpace($reqPath)) { $reqPath = "index.html" }
      $safePath = Join-Path $root ($reqPath -replace '/', '\')
      $fullRoot = [System.IO.Path]::GetFullPath($root)
      $fullTarget = [System.IO.Path]::GetFullPath($safePath)
      if ($fullTarget.StartsWith($fullRoot) -and (Test-Path $fullTarget -PathType Leaf)) {
        $bytes = [System.IO.File]::ReadAllBytes($fullTarget)
        $ext = [System.IO.Path]::GetExtension($fullTarget).ToLowerInvariant()
        $ctx.Response.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
        $ctx.Response.Headers.Add("Accept-Ranges", "bytes")
        $rangeHdr = $ctx.Request.Headers["Range"]
        if ($rangeHdr -and $rangeHdr -match '^bytes=(\d*)-(\d*)$') {
          $total = $bytes.Length
          $start = if ($matches[1]) { [int]$matches[1] } else { 0 }
          $end   = if ($matches[2]) { [int]$matches[2] } else { $total - 1 }
          if ($start -lt 0) { $start = 0 }
          if ($end -ge $total) { $end = $total - 1 }
          $len = [Math]::Max(0, $end - $start + 1)
          $ctx.Response.StatusCode = 206
          $ctx.Response.Headers.Add("Content-Range", "bytes $start-$end/$total")
          $ctx.Response.ContentLength64 = $len
          if ($len -gt 0) { $ctx.Response.OutputStream.Write($bytes, $start, $len) }
        } else {
          $ctx.Response.StatusCode = 200
          $ctx.Response.ContentLength64 = $bytes.Length
          $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        }
      } else {
        $msg = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
        $ctx.Response.StatusCode = 404
        $ctx.Response.OutputStream.Write($msg, 0, $msg.Length)
      }
    } catch {
      # Client aborted stream (normal during rapid audio seeking)
    } finally {
      try { $ctx.Response.OutputStream.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
}
