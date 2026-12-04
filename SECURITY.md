# Security & Privacy Policy — InfoSec Studio v8.0 (AI Governance Edition)

## Security Architecture & Trust Boundary

**InfoSec Studio v8.0 (AI Governance Edition)** is engineered as a **100% client-side, air-gapped, Zero-CDN web application** with zero backend infrastructure, zero databases, zero cookies, and zero external analytics or telemetry.

### Enforced Defense-in-Depth Controls
- **Browser-Enforced Content Security Policy (CSP):**
  ```
  default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none';
  ```
  External script loads, outbound `fetch()` / `XMLHttpRequest` / `WebSocket` calls, external fonts, frames, and `eval()` / `new Function()` are hard-blocked at the browser engine level.
- **Zero Referrer Leakage:** Enforces `<meta name="referrer" content="no-referrer">`.
- **Prototype-Pollution & Untrusted Import Hardening:** Every `localStorage` read, custom `.json` question pack import, and `.json` backup restore passes through `safeJsonParse()` (reviver stripping `__proto__`, `constructor`, and `prototype`), a **5 MB file-size DoS cap**, a **500 custom-item cap**, control-character stripping, and strict schema validation (`validateAndSanitizeQuestion()`).
- **Zero Inline HTML Event Handlers & Zero Dynamic Execution:** Verified via `audit_aigp_full.ps1` (`eval/Function/document.write/javascript:=0`, `inlineHtmlHandlers=0`).
- **GDPR Art. 17 Local Data Erasure:** Users can purge all local `localStorage` study state cleanly in 1 click via **Legal, Ethics & Privacy → Wipe All Local Study Data**.
- **Reproducible Verification:** Anyone can independently verify all 15 compliance and security controls offline via:
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\audit_aigp_full.ps1
  powershell -ExecutionPolicy Bypass -File .\audit_compliance.ps1
  powershell -ExecutionPolicy Bypass -File .\check_bugs.ps1
  ```

## Supported Versions

| Version | Supported | Notes |
| :--- | :---: | :--- |
| `v8.0` (`main`) | Yes | Current audited air-gapped release (`15/15` controls PASS) |

## Reporting a Vulnerability

If you discover a client-side security issue, CSP bypass, XSS vector, or privacy concern:
1. **Please do not open a public issue** containing active exploit steps before triage.
2. Contact the maintainer directly via email at **zane2richardson@gmail.com** or open a GitHub Security Advisory on this repository with reproduction steps and affected browser/OS details.
3. Valid reports will be acknowledged, remediated, re-audited via `audit_aigp_full.ps1`, and documented transparently in the release audit trail.
