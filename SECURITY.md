# Security Policy — InfoSec Studio v8.0 (AI Governance Edition)

## Air-Gapped & Hardened Architecture

**InfoSec Studio v8.0 (AI Governance Edition)** is a 100% deterministic, zero-CDN, air-gapped client-side study studio and linear mock exam simulator:
- **Browser-Enforced Air-Gap CSP:** Enforces `default-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'` + `Referrer-Policy: no-referrer` directly in `index.html` (`0` external HTTP requests).
- **Import & Prototype-Pollution Hardening:** All JSON loads and progress backup restores pass through `safeJsonParse()` (stripping `__proto__`, `constructor`, `prototype`), a 5 MB file-size cap, a 500-item cap, and strict schema validation.
- **Privacy-by-Design:** Zero backend servers, zero cookies, zero analytics, and 1-click GDPR Art. 17 local storage erasure.
- **Cryptographic Verification:** See [`aigp_compliance_audit_report.md`](./aigp_compliance_audit_report.md) and [`InfoSec_Studio_v8_AIGP_Compliance_Audit_Report.pdf`](./InfoSec_Studio_v8_AIGP_Compliance_Audit_Report.pdf) for the full 15-control audit scorecard and SHA-256 manifest.

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `v8.0` (`main`) | Yes |

## Reporting a Vulnerability

If you discover a security vulnerability or unsafe client-side behavior:
1. Open a private security advisory via GitHub's **Security → Advisories → Report a vulnerability** workflow on this repository (preferred), or submit a responsibly detailed issue if no exploit risk is involved.
2. Include clear reproduction steps and potential impact.
