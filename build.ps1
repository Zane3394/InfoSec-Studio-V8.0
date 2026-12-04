$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$tpl   = [System.IO.File]::ReadAllText((Join-Path $root "src\template.html"), [System.Text.Encoding]::UTF8)
$twBase = [System.IO.File]::ReadAllText((Join-Path $root "src\tailwind_base.css"), [System.Text.Encoding]::UTF8)
$twExt  = [System.IO.File]::ReadAllText((Join-Path $root "src\tailwind_aigp_extras.css"), [System.Text.Encoding]::UTF8)
$d1d2  = [System.IO.File]::ReadAllText((Join-Path $root "src\data\course_d1_d2.js"), [System.Text.Encoding]::UTF8)
$d3d4  = [System.IO.File]::ReadAllText((Join-Path $root "src\data\course_d3_d4.js"), [System.Text.Encoding]::UTF8)
$glos  = [System.IO.File]::ReadAllText((Join-Path $root "src\data\glossary_cram.js"), [System.Text.Encoding]::UTF8)
$qs    = [System.IO.File]::ReadAllText((Join-Path $root "src\data\questions.js"), [System.Text.Encoding]::UTF8)
$voScr = [System.IO.File]::ReadAllText((Join-Path $root "src\data\voiceover_scripts.js"), [System.Text.Encoding]::UTF8)
$voTimPath = Join-Path $root "src\data\voiceover_timings.js"
$voTim = if (Test-Path $voTimPath) { [System.IO.File]::ReadAllText($voTimPath, [System.Text.Encoding]::UTF8) } else { "const VOICEOVER_AUDIO_MAP = null;" }
$core  = [System.IO.File]::ReadAllText((Join-Path $root "src\app_core.js"), [System.Text.Encoding]::UTF8)
$snd   = [System.IO.File]::ReadAllText((Join-Path $root "src\soundscape_engine.js"), [System.Text.Encoding]::UTF8)
$voEng = [System.IO.File]::ReadAllText((Join-Path $root "src\voiceover_engine.js"), [System.Text.Encoding]::UTF8)
$amb   = [System.IO.File]::ReadAllText((Join-Path $root "src\ambient_canvas.js"), [System.Text.Encoding]::UTF8)

$out = $tpl.Replace("/*__INJECT_COMPILED_TAILWIND__*/", ($twBase + "`n" + $twExt))
$out = $out.Replace("/*__INJECT_COURSE_D1_D2__*/", $d1d2)
$out = $out.Replace("/*__INJECT_COURSE_D3_D4__*/", $d3d4)
$out = $out.Replace("/*__INJECT_GLOSSARY_CRAM__*/", $glos)
$out = $out.Replace("/*__INJECT_QUESTIONS__*/", $qs)
$out = $out.Replace("/*__INJECT_VOICEOVER_SCRIPTS__*/", $voScr)
$out = $out.Replace("/*__INJECT_VOICEOVER_TIMINGS__*/", $voTim)
$out = $out.Replace("/*__INJECT_APP_CORE__*/", $core)
$out = $out.Replace("/*__INJECT_SOUNDSCAPE__*/", $snd)
$out = $out.Replace("/*__INJECT_VOICEOVER_ENGINE__*/", $voEng)
$out = $out.Replace("/*__INJECT_AMBIENT_CANVAS__*/", $amb)

$dest = Join-Path $root "index.html"
[System.IO.File]::WriteAllText($dest, $out, $utf8NoBom)
Write-Host ("Built Zero-CDN " + $dest + " (" + $out.Length + " chars)")
