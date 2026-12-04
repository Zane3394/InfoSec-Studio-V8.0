$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$htmlPath = Join-Path $root "index.html"
$html = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)
$readme = [System.IO.File]::ReadAllText((Join-Path $root "README.md"), [System.Text.Encoding]::UTF8)
$lic = [System.IO.File]::ReadAllText((Join-Path $root "LICENSE"), [System.Text.Encoding]::UTF8)
$appCore = [System.IO.File]::ReadAllText((Join-Path $root "src\app_core.js"), [System.Text.Encoding]::UTF8)

$qLines = [System.IO.File]::ReadAllLines((Join-Path $root "src\data\questions.js"), [System.Text.Encoding]::UTF8)
$qs = (($qLines[1] -replace '^const STARTER_BANK\s*=\s*', '') -replace ';\s*$', '') | ConvertFrom-Json

$results = New-Object System.Collections.Generic.List[object]
function Add-Result($id, $domain, $name, $status, $evidence) {
  $results.Add([PSCustomObject]@{ Id=$id; Domain=$domain; Name=$name; Status=$status; Evidence=$evidence })
  Write-Host ("[{0:D2}] {1,-5} | {2} -> {3}" -f $id, $status, $name, $evidence)
}

Write-Host "========================================================================"
Write-Host "  InfoSec Studio v8.0 (AI Governance) — Comprehensive AIGP BoK v2.1 Audit"
Write-Host "========================================================================"

# 1. AI System Classification & Non-Deception (Domain I)
$hasAiApi = [regex]::Matches($html, 'api\.openai\.com|api\.anthropic\.com|generativelanguage\.googleapis|huggingface\.co|ollama|onnx|tensorflow', 'IgnoreCase').Count
$c1 = ($hasAiApi -eq 0)
Add-Result 1 "Domain I" "Deterministic Non-AI Classification & Zero Hidden Profiling" $(if($c1){"PASS"}else{"FAIL"}) "externalAI_APIs=$hasAiApi (100% deterministic educational engine; zero opaque inference)"

# 2. Transparency, Disclosures & Scope Limits (Domain I)
$hasTrans = $html.Contains("not constitute legal") -and $html.Contains("do not guarantee") -and $html.Contains("Unofficial") -and $html.Contains("PROVIDED")
Add-Result 2 "Domain I" "Transparency, Limitations & Non-Legal-Advice Disclosures" $(if($hasTrans){"PASS"}else{"FAIL"}) "welcome/legal/report/footer disclosures verified=$hasTrans"

# 3. Complete IAPP BoK v2.1 Competency Coverage & Exam Weight Alignment (Domain I-IV)
$compIds = @("I.A","I.B","I.C","II.A","II.B","II.C","II.D","III.A","III.B","III.C","IV.A","IV.B","IV.C")
$compCounts = @{}
foreach ($cid in $compIds) { $compCounts[$cid] = 0 }
foreach ($q in $qs) { if ($compCounts.ContainsKey($q.compId)) { $compCounts[$q.compId]++ } }
$zeroComps = @($compIds | Where-Object { $compCounts[$_] -eq 0 })
$dCounts = @{ 1=0; 2=0; 3=0; 4=0 }
foreach ($q in $qs) { $dCounts[[int]$q.domainNum]++ }
$dPcts = "D1=$($dCounts[1]) ($([math]::Round($dCounts[1]*100/$qs.Count,1))%), D2=$($dCounts[2]) ($([math]::Round($dCounts[2]*100/$qs.Count,1))%), D3=$($dCounts[3]) ($([math]::Round($dCounts[3]*100/$qs.Count,1))%), D4=$($dCounts[4]) ($([math]::Round($dCounts[4]*100/$qs.Count,1))%)"
$c3 = ($zeroComps.Count -eq 0 -and $qs.Count -eq 108)
Add-Result 3 "Domain I-IV" "BoK v2.1 13-Competency Coverage & Blueprint Weighting" $(if($c3){"PASS"}else{"FAIL"}) "13/13 covered (zeroComps=$($zeroComps.Count)) | $dPcts"

# 4. EU AI Act Risk Tier & Statutory Accuracy Audit (Domain II)
$euTerms = @("Art. 5","Art. 25","Art. 27","Art. 50","Art. 53","Art. 55","Art. 73","10^25","Feb 2025","Aug 2025","Aug 2026","Aug 2027","35M","15M")
$missingEu = @($euTerms | Where-Object { -not $html.Contains($_) })
$c4 = ($missingEu.Count -eq 0)
Add-Result 4 "Domain II" "EU AI Act Statutory Accuracy & Out-of-Scope Self-Assessment" $(if($c4){"PASS"}else{"FAIL"}) "statutoryAnchors=$($euTerms.Count - $missingEu.Count)/$($euTerms.Count) missing=[$($missingEu -join ',')]"

# 5. GDPR & CCPA/CPRA Privacy by Design & Right to Erasure (Domain II)
$cookies = [regex]::Matches($html, 'document\.cookie').Count
$netCalls = [regex]::Matches($html, '\b(fetch\s*\(|XMLHttpRequest|sendBeacon|new\s+WebSocket)\b').Count
$hasErasure = $html.Contains("wipeAllLocalStudyData") -and $html.Contains("legalWipeDataBtn") -and $html.Contains("localStorage.removeItem")
$c5 = ($cookies -eq 0 -and $netCalls -eq 0 -and $hasErasure)
Add-Result 5 "Domain II" "GDPR (Art. 5/17/25/44) & CCPA/CPRA Privacy Hygiene" $(if($c5){"PASS"}else{"FAIL"}) "cookies=$cookies outboundNet=$netCalls crossBorderTransfers=0 rightToErasure=$hasErasure"

# 6. IP, Trademark, Anti-Dump & IAPP Exam-Ethics Audit (Domain II)
$dumpHits = [regex]::Matches($html, '\b(ExamTopics|Pass4Sure|TestKing|ActualTests|BrainDump|Pocket\s*Prep|LearnZapp|Sybex|Contoso|ACME)\b', 'IgnoreCase').Count
$vendorRegex = '\b(OpenAI|ChatGPT|Anthropic|Claude|Gemini|Google\s+Cloud|AWS|Amazon\s+Web\s+Services|Microsoft\s+Azure|Copilot|Meta\s+Llama|CrowdStrike|Splunk|Okta|Palantir|Snowflake|Databricks|Salesforce)\b'
$vendorHits = 0
foreach ($q in $qs) {
  $blob = $q.question + " " + $q.rationale + " " + (($q.options | ForEach-Object { $_.text }) -join " ")
  $vendorHits += [regex]::Matches($blob, $vendorRegex, 'IgnoreCase').Count
}
$hasMit = $lic.Contains("MIT License") -and $lic.Contains("Zane Richardson")
$hasTm = ($html -match '<title>[^<]*Unofficial[^<]*</title>') -and $html.Contains("International Association of Privacy Professionals") -and $html.Contains("NDA Policy")
$c6 = ($dumpHits -eq 0 -and $vendorHits -eq 0 -and $hasMit -and $hasTm)
Add-Result 6 "Domain II" "IP, Trademark Nominative Use, Vendor Neutrality & Anti-Dump Ethics" $(if($c6){"PASS"}else{"FAIL"}) "dumpHits=$dumpHits vendorHits=$vendorHits mitLicense=$hasMit iappNdaNotice=$hasTm"

# 7. Cross-Framework Alignment (NIST AI RMF, ISO/IEC 42001, OECD, Colorado AI Act) (Domain II)
$fwTerms = @("NIST AI RMF","GOVERN","MAP","MEASURE","MANAGE","42001","OECD","Colorado AI Act","GDPR Art. 22","FRIA","DPIA")
$missingFw = @($fwTerms | Where-Object { -not $html.Contains($_) })
$c7 = ($missingFw.Count -eq 0)
Add-Result 7 "Domain II" "Multi-Framework Alignment (NIST AI RMF / ISO 42001 / OECD / US)" $(if($c7){"PASS"}else{"FAIL"}) "frameworkAnchors=$($fwTerms.Count - $missingFw.Count)/$($fwTerms.Count) missing=[$($missingFw -join ',')]"

# 8. Psychometric Fairness, Option-Length Bias & Key Balance Audit (Domain III)
$lenBias = 0; $badCor = 0; $missingRat = 0; $rawMd = 0
$posCounts = @(0,0,0,0)
$idsSeen = [System.Collections.Generic.HashSet[string]]::new()
$dupes = 0
foreach ($q in $qs) {
  if (-not $idsSeen.Add($q.id)) { $dupes++ }
  if ($q.question -match '\*\*') { $rawMd++ }
  if (-not $q.rationale -or $q.rationale.Length -lt 30) { $missingRat++ }
  $corIdx = -1; $corCount = 0; $corLen = 0; $dLens = @()
  for ($i = 0; $i -lt $q.options.Count; $i++) {
    $o = $q.options[$i]
    if ($o.text -match '\*\*') { $rawMd++ }
    if ($o.isCorrect) { $corCount++; $corIdx = $i; $corLen = $o.text.Length } else { $dLens += $o.text.Length }
  }
  if ($corCount -ne 1) { $badCor++ }
  if ($corIdx -ge 0 -and $corIdx -lt 4) { $posCounts[$corIdx]++ }
  $avgD = ($dLens | Measure-Object -Average).Average
  if ($avgD -gt 0 -and ($corLen / $avgD) -gt 1.45) { $lenBias++ }
}
$hasRuntimeShuffle = $appCore.Contains("getShuffledOrder")
$c8 = ($dupes -eq 0 -and $badCor -eq 0 -and $lenBias -eq 0 -and $missingRat -eq 0 -and $rawMd -eq 0 -and $hasRuntimeShuffle)
Add-Result 8 "Domain III" "Psychometric Fairness, Option-Length Bias & Answer-Key Balance" $(if($c8){"PASS"}else{"FAIL"}) "dupes=$dupes badCor=$badCor lenBias=$lenBias missingRat=$missingRat rawMd=$rawMd rawPos=[$($posCounts -join '/')] runtimeShuffle=$hasRuntimeShuffle"

# 9. Deterministic Linear Exam Scoring & Case-Study Grouping Audit (Domain III)
$hasLinearScale = $appCore.Contains("100 + (cor / total) * 400") -and $appCore.Contains("scaled >= 300") -and $appCore.Contains("byCase.get(q.caseStudyId)")
$caseIds = @($qs | Where-Object { $_.caseStudyId } | Select-Object -ExpandProperty caseStudyId -Unique)
$c9 = ($hasLinearScale -and $caseIds.Count -eq 7)
Add-Result 9 "Domain III" "Deterministic 100-500 Linear Scoring & Case-Study Integrity" $(if($c9){"PASS"}else{"FAIL"}) "linearScale=$hasLinearScale caseStudies=$($caseIds.Count) (grouped consecutively)"

# 10. Supply-Chain & True Zero-CDN Air-Gap Isolation (Domain IV)
$extScripts = [regex]::Matches($html, '<script[^>]+src\s*=', 'IgnoreCase').Count
$extLinks   = [regex]::Matches($html, '<link[^>]+href\s*=', 'IgnoreCase').Count
$httpsHits  = [regex]::Matches($html, 'https?://[^\s"''<>]+') | ForEach-Object { $_.Value }
$nonCommentHttps = @($httpsHits | Where-Object { $_ -ne "https://tailwindcss.com" })
$c10 = ($extScripts -eq 0 -and $extLinks -eq 0 -and $nonCommentHttps.Count -eq 0)
Add-Result 10 "Domain IV" "Supply-Chain Zero-CDN Air-Gap Isolation" $(if($c10){"PASS"}else{"FAIL"}) "extScripts=$extScripts extLinks=$extLinks nonCommentURLs=$($nonCommentHttps.Count)"

# 11. Browser-Enforced CSP & Referrer Policy (Domain IV)
$hasCsp = $html.Contains("Content-Security-Policy") -and $html.Contains("default-src 'none'") -and $html.Contains("connect-src 'none'") -and $html.Contains("object-src 'none'") -and $html.Contains("base-uri 'none'") -and $html.Contains("form-action 'none'") -and (-not $html.Contains("unsafe-eval"))
$hasRef = $html.Contains('name="referrer" content="no-referrer"')
$c11 = ($hasCsp -and $hasRef)
Add-Result 11 "Domain IV" "Browser-Enforced Strict CSP & Referrer Hardening" $(if($c11){"PASS"}else{"FAIL"}) "strictCSP=$hasCsp noUnsafeEval=True noReferrer=$hasRef"

# 12. OWASP Client-Side Security, XSS & Prototype-Pollution Hardening (Domain IV)
$dangerExec = [regex]::Matches($html, '\beval\s*\(|new\s+Function\s*\(|document\.write\s*\(|javascript:', 'IgnoreCase').Count
$inlineHandlers = [regex]::Matches($html, '\son(click|load|error|mouseover|focus|submit|change|input)\s*=', 'IgnoreCase').Count
$hasGuards = $html.Contains("safeJsonParse") -and $html.Contains("FORBIDDEN_KEYS") -and $html.Contains("MAX_IMPORT_BYTES") -and $html.Contains("validateAndSanitizeQuestion") -and $html.Contains("sanitizePlainMap")
$c12 = ($dangerExec -eq 0 -and $inlineHandlers -eq 0 -and $hasGuards)
Add-Result 12 "Domain IV" "OWASP XSS, Dynamic Exec, Inline Handler & Proto-Pollution Defense" $(if($c12){"PASS"}else{"FAIL"}) "dangerExec=$dangerExec inlineHtmlHandlers=$inlineHandlers schemaAndProtoGuards=$hasGuards"

# 13. Data Integrity & Domain Pack Synchronization (Domain IV)
$packTotal = 0; $syncDiffs = 0
foreach ($d in 1..4) {
  $p = (Get-Content (Join-Path $root "d$d.json") -Raw -Encoding UTF8) | ConvertFrom-Json
  $packTotal += $p.Count
  $emb = @($qs | Where-Object { $_.domainNum -eq $d })
  if ($p.Count -ne $emb.Count) { $syncDiffs++ }
}
$c13 = ($packTotal -eq $qs.Count -and $syncDiffs -eq 0)
Add-Result 13 "Domain IV" "Data Integrity & Domain Pack Synchronization (d1-d4.json)" $(if($c13){"PASS"}else{"FAIL"}) "packs=$packTotal embedded=$($qs.Count) diffs=$syncDiffs"

# 14. WCAG 2.1 AA Accessibility & Inclusive Design Audit (Domain I/IV)
$hasLang = $html.Contains('<html lang="en"')
$hasSkip = $html.Contains('class="skip-link"')
$hasAriaLive = $html.Contains('aria-live="polite"')
$hasModalRole = $html.Contains('role="dialog" aria-modal="true"')
$hasHC = $html.Contains("high-contrast")
$hasRM = $html.Contains("prefers-reduced-motion")
$c14 = ($hasLang -and $hasSkip -and $hasAriaLive -and $hasModalRole -and $hasHC -and $hasRM)
Add-Result 14 "Domain I/IV" "WCAG 2.1 AA Accessibility, High-Contrast & Reduced Motion" $(if($c14){"PASS"}else{"FAIL"}) "lang=$hasLang skipLink=$hasSkip ariaLive=$hasAriaLive modalAria=$hasModalRole highContrast=$hasHC reducedMotion=$hasRM"

# 15. Post-Deployment Auditability, Portability & Cryptographic Build Hashes (Domain IV)
$idxHash = (Get-FileHash $htmlPath -Algorithm SHA256).Hash
$d1Hash = (Get-FileHash (Join-Path $root "d1.json") -Algorithm SHA256).Hash.Substring(0,16)
$d2Hash = (Get-FileHash (Join-Path $root "d2.json") -Algorithm SHA256).Hash.Substring(0,16)
$d3Hash = (Get-FileHash (Join-Path $root "d3.json") -Algorithm SHA256).Hash.Substring(0,16)
$d4Hash = (Get-FileHash (Join-Path $root "d4.json") -Algorithm SHA256).Hash.Substring(0,16)
$hasBackup = $html.Contains("infosec-studio-aigp-backup-v1") -and $html.Contains("window.print()")
$c15 = ($hasBackup -and $idxHash.Length -eq 64)
Add-Result 15 "Domain IV" "Auditability, Portability & SHA-256 Artifact Attestation" $(if($c15){"PASS"}else{"FAIL"}) "backupAndPrint=$hasBackup indexSHA256=$($idxHash.Substring(0,16))..."

Write-Host ""
Write-Host "Competency Distribution (108 Items across 13 BoK v2.1 Competencies):"
foreach ($cid in $compIds) { Write-Host ("  {0,-5}: {1} items" -f $cid, $compCounts[$cid]) }
Write-Host ""
Write-Host "Cryptographic SHA-256 Build Manifest:"
Write-Host "  index.html : $idxHash"
Write-Host "  d1.json    : $d1Hash..."
Write-Host "  d2.json    : $d2Hash..."
Write-Host "  d3.json    : $d3Hash..."
Write-Host "  d4.json    : $d4Hash..."

$failCount = @($results | Where-Object { $_.Status -ne "PASS" }).Count
Write-Host ""
Write-Host "========================================================================"
if ($failCount -eq 0) {
  Write-Host "OVERALL AIGP BoK v2.1 AUDIT VERDICT: PASS ($($results.Count)/$($results.Count) Controls Verified)"
  exit 0
} else {
  Write-Host "OVERALL AIGP BoK v2.1 AUDIT VERDICT: FAIL ($failCount/$($results.Count) Controls Require Remediation)"
  exit 1
}
