$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$errors = New-Object System.Collections.Generic.List[string]

Write-Host "=== InfoSec Studio (AI Governance Edition) Bug & Integrity Check ==="

# 1. Built HTML sanity
$html = [System.IO.File]::ReadAllText((Join-Path $root "index.html"), [System.Text.Encoding]::UTF8)
$inj = [regex]::Matches($html, "__INJECT_").Count
if ($inj -ne 0) { $errors.Add("Unreplaced __INJECT_ tokens: $inj") }
$sOpen = [regex]::Matches($html, "<script").Count
$sClose = [regex]::Matches($html, "</script>").Count
if ($sOpen -ne $sClose) { $errors.Add("Mismatched <script> tags: $sOpen open vs $sClose close") }
Write-Host "[1/6] HTML build -> $($html.Length) chars | injectTokens=$inj | scripts=$sOpen/$sClose"

# 2. DOM ID references
$tpl  = [System.IO.File]::ReadAllText((Join-Path $root "src\template.html"), [System.Text.Encoding]::UTF8)
$core = [System.IO.File]::ReadAllText((Join-Path $root "src\app_core.js"), [System.Text.Encoding]::UTF8)
$allHtml = $tpl + "`n" + $core
$ids = [regex]::Matches($core, 'getElementById\("([^"]+)"\)') | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique
$missingIds = @()
foreach ($id in $ids) {
  if ($allHtml -notmatch ('id="' + [regex]::Escape($id) + '"')) { $missingIds += $id }
}
if ($missingIds.Count -gt 0) { $errors.Add("Missing DOM IDs: $($missingIds -join ', ')") }
Write-Host "[2/6] DOM IDs -> Checked $($ids.Count), Missing=$($missingIds.Count)"

# 3. Course & Widgets check
$d12 = [System.IO.File]::ReadAllText((Join-Path $root "src\data\course_d1_d2.js"), [System.Text.Encoding]::UTF8)
$d34 = [System.IO.File]::ReadAllText((Join-Path $root "src\data\course_d3_d4.js"), [System.Text.Encoding]::UTF8)
$allCourse = $d12 + "`n" + $d34
$wTypes = [regex]::Matches($allCourse, 'widgetType:\s*"([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
foreach ($w in $wTypes) {
  if ($core -notmatch ('comp\.widgetType === "' + [regex]::Escape($w) + '"')) { $errors.Add("Missing widget handler: $w") }
}
$checksCnt = [regex]::Matches($allCourse, '\{\s*q:\s*"').Count
Write-Host "[3/6] Course -> Competencies=$($wTypes.Count)/13 | MasteryChecks=$checksCnt"

# 4. Question bank audit
$qLines = [System.IO.File]::ReadAllLines((Join-Path $root "src\data\questions.js"), [System.Text.Encoding]::UTF8)
$cs = (($qLines[0] -replace '^const CASE_STUDIES\s*=\s*', '') -replace ';\s*$', '') | ConvertFrom-Json
$qs = (($qLines[1] -replace '^const STARTER_BANK\s*=\s*', '') -replace ';\s*$', '') | ConvertFrom-Json
$romanMap = @{ "I"=1; "II"=2; "III"=3; "IV"=4 }
$seenIds = @{}
$badCor = 0; $badCs = 0; $badDom = 0; $lenBias = 0; $missingRat = 0; $untagged = 0; $dupes = 0
foreach ($q in $qs) {
  if ($seenIds.ContainsKey($q.id)) { $dupes++ } else { $seenIds[$q.id] = $true }
  $cOpts = @($q.options | Where-Object { $_.isCorrect -eq $true })
  if ($cOpts.Count -ne 1) { $badCor++; $errors.Add("Bad correct count on $($q.id)") }
  if ($q.caseStudyId -and -not ($cs.PSObject.Properties.Name -contains $q.caseStudyId)) { $badCs++; $errors.Add("Broken caseStudyId on $($q.id)") }
  if (-not $q.compId) { $untagged++; $errors.Add("Missing compId on $($q.id)") }
  else {
    $expD = $romanMap[($q.compId -split '\.')[0]]
    if ($q.domainNum -ne $expD) { $badDom++; $errors.Add("Domain mismatch on $($q.id): D$($q.domainNum) vs $($q.compId)") }
  }
  if (-not $q.rationale) { $missingRat++; $errors.Add("Missing rationale on $($q.id)") }
  $cLen = $cOpts[0].text.Length
  $dLens = @($q.options | Where-Object { -not $_.isCorrect } | ForEach-Object { $_.text.Length })
  if ($cLen -gt (($dLens | Measure-Object -Average).Average * 1.45)) { $lenBias++; $errors.Add("Option length bias on $($q.id)") }
}
Write-Host "[4/6] Question Bank -> Total=$($qs.Count) | CaseStudies=$($cs.PSObject.Properties.Name.Count) | Dupes=$dupes BadCor=$badCor BadCS=$badCs BadDom=$badDom Untagged=$untagged LenBias=$lenBias"

# 5. Raw markdown & dangerous </script> checks
$rawEscQ = [regex]::Matches($core, 'esc\(q\.question\)|esc\(o\.text\)').Count
if ($rawEscQ -gt 0) { $errors.Add("Found $rawEscQ raw esc() calls on question/option text (use mdBold)") }
$glos = [System.IO.File]::ReadAllText((Join-Path $root "src\data\glossary_cram.js"), [System.Text.Encoding]::UTF8)
$accScript = [regex]::Matches($d12 + $d34 + $glos + $core, '</script>', 'IgnoreCase').Count
if ($accScript -gt 0) { $errors.Add("Accidental </script> inside JS modules: $accScript") }
$bt = [regex]::Matches($core, '`').Count
if (($bt % 2) -ne 0) { $errors.Add("Odd backtick count in app_core.js: $bt") }
Write-Host "[5/6] Rendering & Safety -> RawEscQ=$rawEscQ | AccidentalScriptEnd=$accScript | AppCoreBackticks=$bt"

# 6. Lexical balance on data modules
$dataFiles = @("src\data\course_d1_d2.js","src\data\course_d3_d4.js","src\data\glossary_cram.js","src\data\questions.js")
foreach ($rel in $dataFiles) {
  $text = [System.IO.File]::ReadAllText((Join-Path $root $rel), [System.Text.Encoding]::UTF8)
  $stack = New-Object System.Collections.Stack
  $inStr = $null; $esc = $false
  for ($i = 0; $i -lt $text.Length; $i++) {
    $c = $text[$i]
    if ($inStr) {
      if ($esc) { $esc = $false; continue }
      if ($c -eq '\') { $esc = $true; continue }
      if ($c -eq $inStr) { $inStr = $null }
      continue
    }
    if ($c -eq '"' -or $c -eq "'" -or $c -eq '`') { $inStr = $c; continue }
    if ($c -eq '{' -or $c -eq '[' -or $c -eq '(') { $stack.Push($c) }
    elseif ($c -eq '}' -or $c -eq ']' -or $c -eq ')') {
      if ($stack.Count -eq 0) { $errors.Add("Unmatched $c in $rel"); break }
      $top = $stack.Pop()
      if (($c -eq '}' -and $top -ne '{') -or ($c -eq ']' -and $top -ne '[') -or ($c -eq ')' -and $top -ne '(')) {
        $errors.Add("Mismatched $top/$c in $rel"); break
      }
    }
  }
  if ($inStr) { $errors.Add("Unclosed string in $rel") }
  if ($stack.Count -gt 0) { $errors.Add("Unclosed brackets in $rel ($($stack.Count))") }
}
Write-Host "[6/6] Lexical balance on 4 data modules -> Complete"

if ($errors.Count -eq 0) {
  Write-Host "RESULT: PASS (0 bugs detected!)"
  exit 0
} else {
  Write-Host "RESULT: FAIL ($($errors.Count) issues):"
  $errors | ForEach-Object { Write-Host "  - $_" }
  exit 1
}
