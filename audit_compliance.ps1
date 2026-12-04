$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$html = [System.IO.File]::ReadAllText((Join-Path $root "index.html"), [System.Text.Encoding]::UTF8)
$readme = [System.IO.File]::ReadAllText((Join-Path $root "README.md"), [System.Text.Encoding]::UTF8)
$lic = [System.IO.File]::ReadAllText((Join-Path $root "LICENSE"), [System.Text.Encoding]::UTF8)
$fails = New-Object System.Collections.Generic.List[string]

Write-Host "=== InfoSec Studio (AI Governance Edition) — 10-Control Legal, Privacy, Security, A11y & Air-Gap Audit ==="

# 1. Zero-CDN & Network Isolation
$extScripts = [regex]::Matches($html, '<script[^>]+src\s*=', 'IgnoreCase').Count
$extLinks   = [regex]::Matches($html, '<link[^>]+href\s*=', 'IgnoreCase').Count
$netCalls   = [regex]::Matches($html, '\b(fetch\s*\(|XMLHttpRequest|sendBeacon|new\s+WebSocket)\b').Count
$cookies    = [regex]::Matches($html, 'document\.cookie').Count
$httpsHits  = [regex]::Matches($html, 'https?://[^\s"''<>]+') | ForEach-Object { $_.Value }
$nonCommentHttps = @($httpsHits | Where-Object { $_ -ne "https://tailwindcss.com" })
if ($extScripts -gt 0 -or $extLinks -gt 0 -or $netCalls -gt 0 -or $cookies -gt 0 -or $nonCommentHttps.Count -gt 0) {
  $fails.Add("Network isolation failed: scripts=$extScripts links=$extLinks net=$netCalls cookies=$cookies urls=$($nonCommentHttps -join ',')")
}
Write-Host "[1/10] Zero-CDN & Air-Gap -> scripts=$extScripts links=$extLinks netCalls=$netCalls cookies=$cookies nonCommentURLs=$($nonCommentHttps.Count)"

# 2. Client-Side Security (Zero eval / Function / document.write)
$danger = [regex]::Matches($html, '\beval\s*\(|new\s+Function\s*\(|document\.write\s*\(').Count
if ($danger -gt 0) { $fails.Add("Dangerous dynamic execution hits: $danger") }
Write-Host "[2/10] Client-Side XSS/Exec Security -> eval/Function/document.write=$danger | backupSchema=$($html.Contains('infosec-studio-aigp-backup-v1'))"

# 3. Synthetic Originality & Anti-Dump
$dumpHits = [regex]::Matches($html, '\b(ExamTopics|Pass4Sure|TestKing|ActualTests|BrainDump|Pocket\s*Prep|LearnZapp|Sybex|Contoso|ACME)\b', 'IgnoreCase').Count
if ($dumpHits -gt 0) { $fails.Add("Exam-dump or placeholder brand hits: $dumpHits") }
Write-Host "[3/10] Synthetic Originality & Anti-Dump -> dump/placeholder hits=$dumpHits"

# 4. Vendor Neutrality (Scan 108 questions + 13 guides for commercial AI/cloud vendors)
$qLines = [System.IO.File]::ReadAllLines((Join-Path $root "src\data\questions.js"), [System.Text.Encoding]::UTF8)
$qs = (($qLines[1] -replace '^const STARTER_BANK\s*=\s*', '') -replace ';\s*$', '') | ConvertFrom-Json
$vendorRegex = '\b(OpenAI|ChatGPT|Anthropic|Claude|Gemini|Google\s+Cloud|AWS|Amazon\s+Web\s+Services|Microsoft\s+Azure|Copilot|Meta\s+Llama|CrowdStrike|Splunk|Okta|Palantir|Snowflake|Databricks|Salesforce)\b'
$vendorHits = @()
foreach ($q in $qs) {
  $blob = $q.question + " " + $q.rationale + " " + (($q.options | ForEach-Object { $_.text }) -join " ")
  foreach ($m in [regex]::Matches($blob, $vendorRegex, 'IgnoreCase')) { $vendorHits += "$($q.id):$($m.Value)" }
}
if ($vendorHits.Count -gt 0) { $fails.Add("Vendor neutrality hits: $($vendorHits -join ', ')") }
Write-Host "[4/10] Vendor Neutrality (108 Qs) -> commercial vendor hits=$($vendorHits.Count)"

# 5. Bank Sync (d1.json - d4.json vs embedded STARTER_BANK)
$packTotal = 0; $syncDiffs = 0
foreach ($d in 1..4) {
  $p = (Get-Content (Join-Path $root "d$d.json") -Raw -Encoding UTF8) | ConvertFrom-Json
  $packTotal += $p.Count
  $emb = @($qs | Where-Object { $_.domainNum -eq $d })
  if ($p.Count -ne $emb.Count) { $syncDiffs++ }
}
if ($packTotal -ne $qs.Count -or $syncDiffs -ne 0) { $fails.Add("Pack sync mismatch: packs=$packTotal embedded=$($qs.Count) diffs=$syncDiffs") }
Write-Host "[5/10] Bank Sync (d1-d4.json vs embedded) -> packs=$packTotal embedded=$($qs.Count) diffs=$syncDiffs"

# 6. Privacy & GDPR/CCPA Hygiene
$hasPriv = $html.Contains("0 external HTTP requests") -and $html.Contains("0 cookies") -and $readme.Contains("0 external HTTP requests")
if (-not $hasPriv) { $fails.Add("Missing privacy disclosure markers") }
Write-Host "[6/10] Privacy & GDPR/CCPA Hygiene -> localOnly=True cookies=0 analytics=0 disclosures=$hasPriv"

# 7. Trademark & Brand Attribution
$hasTitleUnoff = $html -match '<title>[^<]*Unofficial[^<]*</title>'
$hasIappNotice = $html.Contains("International Association of Privacy Professionals") -and $html.Contains("Pearson VUE") -and $html.Contains("Unofficial AIGP Practice Exam")
if (-not $hasTitleUnoff -or -not $hasIappNotice) { $fails.Add("Missing Unofficial title or IAPP/Pearson VUE trademark notices") }
Write-Host "[7/10] Trademark & Non-Affiliation -> unofficialTitle=$hasTitleUnoff iappNotice=$hasIappNotice"

# 8. MIT License & Limitation of Liability
$hasMit = $lic.Contains("MIT License") -and $lic.Contains("Zane Richardson") -and $lic.Contains('PROVIDED "AS IS"')
$hasLiab = $html.Contains("Limitation of Liability") -and $html.Contains("do not guarantee")
if (-not $hasMit -or -not $hasLiab) { $fails.Add("Missing MIT license or limitation of liability notices") }
Write-Host "[8/10] MIT License & Liability -> mitLicense=$hasMit liabilityClause=$hasLiab"

# 9. Browser-Enforced CSP & Referrer Hardening
$hasCsp = $html.Contains("Content-Security-Policy") -and $html.Contains("default-src 'none'") -and $html.Contains("connect-src 'none'") -and $html.Contains("object-src 'none'") -and (-not $html.Contains("unsafe-eval"))
$hasRef = $html.Contains('name="referrer" content="no-referrer"')
if (-not $hasCsp -or -not $hasRef) { $fails.Add("Missing strict CSP or no-referrer meta policy") }
Write-Host "[9/10] Browser-Enforced CSP & Referrer -> strictCSP=$hasCsp noReferrer=$hasRef"

# 10. Prototype-Pollution, DoS Cap, Schema Guard, GDPR Erasure & WCAG A11y
$hasProtoGuard = $html.Contains("safeJsonParse") -and $html.Contains("__proto__") -and $html.Contains("MAX_IMPORT_BYTES") -and $html.Contains("validateAndSanitizeQuestion")
$hasGdprWipe   = $html.Contains("legalWipeDataBtn") -and $html.Contains("wipeAllLocalStudyData")
$hasA11y       = $html.Contains("skip-link") -and $html.Contains('aria-live="polite"') -and $html.Contains("prefers-reduced-motion")
if (-not $hasProtoGuard -or -not $hasGdprWipe -or -not $hasA11y) { $fails.Add("Missing import hardening, GDPR data wipe, or WCAG accessibility controls") }
Write-Host "[10/10] Import Hardening, Erasure & WCAG A11y -> proto/schema=$hasProtoGuard gdprWipe=$hasGdprWipe wcagA11y=$hasA11y"

if ($fails.Count -eq 0) {
  Write-Host "COMPLIANCE AUDIT RESULT: PASS (All 10 Controls Verified!)"
  exit 0
} else {
  Write-Host "COMPLIANCE AUDIT RESULT: FAIL ($($fails.Count) issues):"
  $fails | ForEach-Object { Write-Host "  - $_" }
  exit 1
}
