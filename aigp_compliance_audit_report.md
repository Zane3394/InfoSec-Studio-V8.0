# InfoSec Studio v8.0 (AI Governance Edition) — Automated Technical & Governance Self-Check Report (BoK v2.1)

**Project Owner:** Zane Richardson  
**Build Disclosure:** AI-Assisted Study Build (Gemini / Antigravity) — **Manual Human-in-the-Loop (HITL) Content Verification Ongoing**  
**Release Artifact:** `index.html` (`1,067,938` bytes + 68 local offline studio MP3 chapters in `audio/vo/` — Zero-CDN Standalone Air-Gapped Release)  
**Check Date:** 2026-12-04 (EST)  
**Automated Check Verdict:** **PASS (15 / 15 Automated Controls Verified + 0 Console Errors + 0 CSP Violations + 0 External Requests)**  
**Formatted PDF Report:** [`InfoSec_Studio_v8_AIGP_Compliance_Audit_Report.pdf`](./InfoSec_Studio_v8_AIGP_Compliance_Audit_Report.pdf)

> [!NOTE]
> This document records **reproducible automated technical and structural self-checks** on **InfoSec Studio v8.0 (AI Governance Edition)**—an AI-assisted educational study build aligned with **IAPP AIGP® Body of Knowledge v2.1** concepts. All 15 technical checks are reproducible offline via `audit_aigp_full.ps1`, `audit_compliance.ps1`, and `check_bugs.ps1`. **Manual human-in-the-loop (HITL) review of all legal citations and study scenarios is actively ongoing.** This is an automated self-check, not an independent third-party audit or legal advice.

---

## 1. System Card & Regulatory Classification
- **Architecture:** 100% deterministic, client-side educational platform & linear exam simulator (zero hidden ML inference, zero opaque profiling).
- **EU AI Act (Regulation (EU) 2024/1689):** **Out of Scope (Non-AI Software)** — zero Art. 5 prohibited practices, zero Annex III high-risk profiling, zero biometric/emotion inference.
- **GDPR & CCPA/CPRA:** Data minimization (Art. 5), Privacy by Design/Default (Art. 25), zero cross-border transfers (Ch. V N/A; **0 external HTTP requests**, **0 cookies**, **0 analytics**), and **1-click Right to Erasure** (Art. 17) via `Wipe All Local Study Data`.

---

## 2. 15-Control AIGP BoK v2.1 Audit Scorecard

| # | BoK Domain | Control | Verdict | Verified Evidence |
|---|---|---|---|---|
| 01 | Domain I | Deterministic Non-AI Classification & Zero Hidden Profiling | **PASS** | `externalAI_APIs=0`; deterministic educational logic |
| 02 | Domain I | Transparency, Limitations & Non-Legal-Advice Disclosures | **PASS** | Verified across Welcome Hub, Legal Modal, Exam Report & Footer |
| 03 | Dom. I–IV | Complete BoK v2.1 13-Competency Coverage & Blueprint Weighting | **PASS** | `13/13` competencies (`I.A`–`IV.C`), `13` labs, `39` checks, `80` glossary terms, `108` items (`D1 19.4%`, `D2 25.0%`, `D3 24.1%`, `D4 31.5%`) |
| 04 | Domain II | EU AI Act Statutory Accuracy & Out-of-Scope Self-Assessment | **PASS** | `14/14` statutory anchors verified (Art. 5, 25, 27, 50, 53, 55, 73; 10²⁵ FLOPs; €35M/7%, €15M/3%; Feb 2025–Aug 2027 clocks) |
| 05 | Domain II | GDPR (Art. 5/17/25/44) & CCPA/CPRA Privacy Hygiene | **PASS** | `cookies=0`, `outboundNet=0`, `crossBorderTransfers=0`, `rightToErasure=True` |
| 06 | Domain II | IP, Trademark Nominative Use, Vendor Neutrality & Anti-Dump Ethics | **PASS** | `dumpHits=0`, `vendorHits=0`, MIT License verified, IAPP NDA Policy alignment |
| 07 | Domain II | Multi-Framework Alignment (NIST AI RMF / ISO 42001 / OECD / US) | **PASS** | `11/11` framework anchors verified |
| 08 | Domain III | Psychometric Fairness, Option-Length Bias & Answer-Key Balance | **PASS** | `dupes=0`, `badCor=0`, `lenBias=0`, `missingRat=0`, `rawMd=0`, exact `27/27/27/27` raw key balance + live Fisher-Yates shuffle |
| 09 | Domain III | Deterministic 100–500 Linear Scoring & Case-Study Grouping | **PASS** | `100 + (cor/total)*400` (`>=300` pass); `7` fictional company case studies grouped consecutively |
| 10 | Domain IV | Supply-Chain Zero-CDN Air-Gap Isolation | **PASS** | `extScripts=0`, `extLinks=0`, `nonCommentURLs=0`; live browser verified `0` external requests |
| 11 | Domain IV | Browser-Enforced Strict CSP & Referrer Hardening | **PASS** | `default-src 'none'; connect-src 'none'; object-src 'none'` (zero `unsafe-eval`) + `no-referrer`; `0` CSP violations live |
| 12 | Domain IV | OWASP XSS, Dynamic Exec, Inline Handler & Proto-Pollution Defense | **PASS** | `dangerExec=0`, `inlineHtmlHandlers=0`, `safeJsonParse()` proto-pollution reviver, 5 MB DoS cap & 500-item schema validator |
| 13 | Domain IV | Data Integrity & Domain Pack Synchronization (`d1.json`–`d4.json`) | **PASS** | `packs=108` vs `embedded=108`, `diffs=0`; `160/160` DOM IDs verified (`0` bugs); all 108 scenarios enriched with `decisionRule` & per-option `trapTag`/`trapWhy` |
| 14 | Dom. I/IV | WCAG 2.1 AA Accessibility, High-Contrast & Reduced Motion | **PASS** | `lang="en"`, skip-link, `aria-live="polite"`, `role="dialog" aria-modal="true"`, High-Contrast & `prefers-reduced-motion` |
| 15 | Domain IV | Post-Deployment Auditability, Portability & SHA-256 Attestation | **PASS** | Schema-validated `.json` backup/restore (`infosec-studio-aigp-backup-v1`), printable diagnostic reports, SHA-256 manifest |

---

## 3. Audit Findings & Remediation Log (Initial Audit → Final Verified PASS)
- **F-01 (Psychometric Key Balance — CLOSED):** Initial run detected raw JSON answer-key concentration (`108/0/0/0` at index 0 prior to runtime shuffle). Remediated via deterministic balanced key rotation (`27/27/27/27` across A/B/C/D) across `questions.js` and `d1.json`–`d4.json`.
- **F-02 (Raw Markdown Artifacts — CLOSED):** Initial run detected `13` unstripped `**markdown**` strings in option/stem text. Cleaned and re-verified `rawMd=0`.
- **F-03 (Statutory Citation & Disclosure Precision — CLOSED):** Expanded abbreviated `Art. 51 & 55` to explicit `EU AI Act Art. 51 & Art. 55` and standardized `PROVIDED "AS IS"` / non-legal-advice notices (`14/14` statutory anchors verified).
- **F-04 (Live QA Drawer Auto-Close — CLOSED):** Removed duplicate hoisted `jumpToPracticeForComp()` shadow so Lifecycle/Law Triage jumps close the slide-over drawer cleanly (`drawerHasOpenClass=false` verified live).

---

## 4. Cryptographic SHA-256 Artifact Manifest

| Release File | SHA-256 Digest |
|---|---|
| `index.html` | `8FF95A6E927C458477B95A50B22CA4FCFE265C2AF5E7A5C2CD7E0786468B939A` |
| `d1.json` | `236FF1D13110DBB225042E14BFF4DCD888C629C89CF8849A2FDEA1B1AE7C07FC` |
| `d2.json` | `C791554455323C0DCF87B8C98969A2EBFCC7EAD745E7DD1A7E0A46451E25E6E9` |
| `d3.json` | `80E4DE4D68964B8CF63AC4613E6642EBEECB6311800D7F8A9C0D8EB7B47D3047` |
| `d4.json` | `04050B001E399B34DF8C3A9C291693192D528A1D46CFE4878D1A8AE221D46A5B` |
| `LICENSE` | `5BDBAEBA0EDBBFC053BD2BC8112F6948CAC6D13D9B5BFF31EA77B19444A2D4CD` |
