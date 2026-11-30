# InfoSec Studio v8.0 — AI Governance Edition (AIGP BoK v2.1)

**Live Interactive Demo:** https://zane3394.github.io/InfoSec-Studio-V8.0/

> **Part of the InfoSec Studio family: an independent, unofficial, zero-CDN air-gapped AI governance study guide, hands-on practice studio, and linear mock exam simulator aligned to the IAPP AIGP® Body of Knowledge v2.1.0.**

`Zero External Requests` · `13 Beginner Study Guides + Labs` · `108 Original Synthetic Scenarios` · `Linear 100–500 Exam Sim` · `100% Local-First Privacy` · `MIT Licensed`

---

## Key Capabilities

### 1. Guided Beginner-First Study Guide (13 Competencies · BoK v2.1)
- Plain-English Big Picture intros, everyday analogies, 3–4 structured building-block concept cards per competency, Quick-Compare reference tables, Exam Straight-Talk callouts, and official BoK v2.1 checklists across Domains I–IV (`I.A`–`IV.C`).
- **13 Custom Interactive Hands-On Labs** (Probabilistic AI simulator, Role Explorer, Lifecycle Map, GDPR Readiness, Existing-Law Matcher, EU AI Act Sorter, ISO/NIST/OECD Matcher, Harms Matrix, Proxy Bias & Split Lab, Go/No-Go Release Gate, Architecture Selector, Contract Redliner, Live Drift & Kill-Switch Lab).
- **62 Click-to-Define Glossary Terms** auto-linked inline, plus a slide-over **Reference & Governance Toolkit Drawer** (`Cram Sheet`, searchable `A–Z Glossary`, **`EU AI Act & Global AI Law Triage Workbench`**, **`5-Stage AIGP Lifecycle & Artifact Mapper`**, and persistent `Notes`).

### 2. Unique AIGP-Specific Interactive Study Workbenches
- **EU AI Act & Global AI Law Triage Workbench:** Select from 9 high-yield AIGP exam use cases (HR Screening, Workplace Emotion Recognition, Credit Scoring, Social Scoring, Medical Device Annex I, Chatbot/Deepfake, Standard & Systemic-Risk GPAI > 10²⁵ FLOPs, Minimal Risk), toggle your role (`Deployer`, `Provider`, or `Substantial Modification — Art. 25 Role Upgrade`), and switch between **EU Market Impact** and **US / Global Sectoral Scope** to inspect exact risk tiers, penalty caps (7% / 3% / 1.5%), effective clocks, FRIA/DPIA triggers, and 1-click study/practice jumps.
- **5-Stage AIGP Lifecycle & Governance Artifact Mapper:** Walk through `1. Plan & Scope` → `2. Data & Design` → `3. Build & Validate` → `4. Procure & Deploy` → `5. Monitor & Retire`, filter mandatory governance artifacts by owner role (`AI Gov Lead`, `Legal / DPO`, `ML Eng`, `Procurement`), cross-reference **NIST AI RMF** & **ISO/IEC 42001** clauses, review the #1 exam trap per stage, and launch targeted Practice Mode drills in 1 click.

### 3. Focused Study / Practice Mode (`d1.json`–`d4.json`)
- **108 original, vendor-neutral synthetic scenarios** (78 standalone + 30 grouped across 7 fictional company Case Studies), tagged to exact BoK v2.1 competencies (`I.A`–`IV.C`) with balanced option lengths.
- **Smart Queues:** `All`, `Unanswered`, `Blind Spots` (Confident + Wrong), `Missed`, `Flagged`, and `Case Studies`.
- **Active Learning:** Optional `Guess / Unsure / Confident` rating, **Instant Check (Tutor Mode)** toggle, **Right-Click Strikethrough**, keyboard shortcuts, **1-click Learn ↔ Practice jump links**, and **1-click `.json` Progress Backup & Restore**.

### 4. Linear Timed IAPP AIGP Mock Exam Simulator (Non-CAT)
- **3 Linear Mock Modes:** 20 Qs (35 min), 50 Qs (85 min), and 100 Qs (165 min) scored on the **100–500 scale (300 to pass)**, with Case Studies grouped consecutively just like test day.
- **Testing-Center Ergonomics:** Live timer, Pause/Resume privacy curtain, Flagging, Question Navigator Grid, inline Submit Confirmation, 4-domain score bars, **Readiness Trend Sparkline SVG**, Question-by-Question Review, and **Print / Save PDF Report**.

### 5. Welcome Hub, Active Companion Sanctuary & 4-Layer Offline Soundscape
- **Illustrated Welcome Hub Intro Screen** featuring clickable rooftop Black Cat & Barn Owl SVG companions and direct launch into Study Guide, Practice Mode, or Mock Exam Sim.
- Dual **Midnight Sanctuary** and **Nordic Golden Morning** HTML5 Canvas worlds featuring the active patrolling **Black Cat** (click to pet/purr, double-click hop-pounce), swooping **Barn Owl** (click head-roll/hoot, double-click flight across perches), steaming tea mug, paper lantern/wind chime, viaduct train summon, streak celebrations, **Scenic Sanctuary View (`V`)**, **Pomodoro Focus Sprint (`25/5` & `50/10`) with Auto-Scenic Break**, **High-Contrast Mode**, and a **4-layer procedural Web Audio soundscape mixer** (stereo Voss pink-noise rain wash, brown-noise eaves, raindrop plinks, distant thunder, warm Lo-Fi seventh-chord ambient pad, Nordic morning breeze/stream/songbirds/chimes, and independent companion SFX).

---

## Security, Hardening & Air-Gapped Privacy Architecture

- **Browser-Enforced Air-Gap CSP:** `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; media-src 'none'; font-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none';">` + `<meta name="referrer" content="no-referrer">` hard-blocks external fetches, scripts, fonts, frames, and `eval()` at the browser engine level.
- **True Zero-CDN Build:** All Tailwind utility CSS is pre-compiled inline (`<style id="compiled-tailwind">`) with native system font stacks and offline Web Audio synthesis — **0 external HTTP requests**, **0 cookies**, **0 analytics**, and **0 third-party IP leakage** (GDPR Art. 5/25 & CCPA/CPRA clean by design).
- **Import & Prototype-Pollution Hardening:** All `localStorage` loads, custom `.json` packs, and `.json` backup restores pass through `safeJsonParse()` (stripping `__proto__`, `constructor`, `prototype`), a **5 MB file-size DoS cap**, a **500 custom-item cap**, and strict per-field schema validation (`validateAndSanitizeQuestion()`).
- **GDPR Art. 17 Right to Erasure & WCAG 2.1 AA Ergonomics:** 1-click **Wipe All Local Study Data** button inside the Legal & Privacy modal, keyboard **Skip-to-Main-Content** link, `aria-live="polite"` status announcements, `role="dialog" aria-modal="true"` overlays, High-Contrast Mode, and `prefers-reduced-motion` support.

---

## Quick Start & Rebuild

Double-click `index.html` in any modern browser—no internet, Node.js, or servers required.

To rebuild `index.html` after editing `src/`:
```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1
powershell -ExecutionPolicy Bypass -File .\check_bugs.ps1
powershell -ExecutionPolicy Bypass -File .\audit_compliance.ps1
```

---

## Legal, Trademark, Privacy & Liability Notices

- **Trademark & Non-Affiliation (Nominative Fair Use):** IAPP® and AIGP® are registered trademarks of the International Association of Privacy Professionals, Inc. (IAPP). Pearson VUE® is a registered trademark of Pearson Education, Inc. ISO®, NIST®, and OECD® are trademarks of their respective standards bodies. InfoSec Studio (AI Governance Edition) is an independent, unofficial educational project and is **not** affiliated with, endorsed by, sponsored by, or approved by IAPP or Pearson VUE.
- **100% Original Synthetic Content (Anti-Dump & Ethics Attestation):** Every study guide, lab, fictional case study, question stem, option, and rationale is 100% original, vendor-neutral synthetic educational content aligned with publicly published AI governance principles and IAPP BoK v2.1 domains. No real, recalled, or proprietary exam questions are included.
- **No Warranty & Limitation of Liability:** Provided **"AS IS"** under the [MIT License](./LICENSE) without warranty of any kind. Practice scores and mock simulations do not guarantee official exam outcomes and do not constitute legal, regulatory, or compliance advice.
- **Privacy:** 100% local-only browser `localStorage` with zero external network requests.

