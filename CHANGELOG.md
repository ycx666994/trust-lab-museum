# Changelog

All notable changes to **Trust Lab · AI Failure Museum** are documented in this file.

## [2.23.0] - 2026-12-12
### Security & Architecture Hardening
- **SSRF Prevention (`/api/ai-live`)**: Replaced free-form `userBaseUrl` with a strict HTTPS allowlist (`src/engines/llmAllowlist.ts`) permitting only OpenAI, DeepSeek, OpenRouter, and Google Gemini official endpoints; upgraded RAG & M4 UIs to a provider dropdown.
- **Persistent Distributed Rate Limiting & Daily Quotas (`netlify/functions/_rateLimit.mts`)**: Replaced volatile isolate-local memory `Map`s with Netlify Blobs-backed per-IP & global daily quotas (`30/hr` + `300/day` for `/api/ai-live`, `60/hr` + `1000/day` for `/api/audit`, `3/min` for `/api/leaderboard`).
- **Security Response Headers (`netlify.toml`)**: Added `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN` (preserving same-origin underground lab iframes), `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`.
- **Chronological Blob Sorting**: Explicitly sorted Netlify Blobs keys by timestamp before slicing latest leaderboard & submission records.
- **Honest Scoping & Accessibility**: Clarified exam server-side answer verification (preserving 100% offline exam capability) and local visitor nameplate registration; added `aria-label` attributes to topbar icon buttons and `@media (prefers-reduced-motion: reduce)` support.
- **Testing**: Added SSRF allowlist unit tests (22/22 Vitest tests passing).

## [2.22.0] - 2026-12-11
### Industrial Full-Stack Upgrade
- Added 7 Netlify Serverless Functions (`/api/audit`, `/api/audit-reports`, `/api/leaderboard`, `/api/submissions`, `/api/ai-live`, `/api/metrics`, `/api/health`) with Netlify Blobs & Netlify AI Gateway integration and 100% offline graceful fallback.
- Added BYOD Industrial Model Audit Lab (`#/audit-lab`) with 10-bin ECE/MCE/Brier, optimal temperature scaling $T^*$, EEOC Four-Fifths (80%) fairness audit, SHA-256 cloud certificates, and CI/CD HTTP 422 gate.
- Added Pre-Test / Post-Test learning gain loop on Passport view, GitHub Actions CI workflow, MIT `LICENSE`, and eliminated build-time font warnings.
- Removed render-blocking Google Fonts CDN from both underground research labs (`emergence-lab.html`, `horizon-workbench.html`).

## [2.20.0] - 2026-12-10
### Games, Imperial Exam & Audit Hardening
- Added 5-paper, 100-question balanced (`5A/5B/5C/5D`, anti-length-bias) Imperial Exam Hall (`#/exam`) and 3-case multi-branch Murder Mystery (`《黑箱罗生门》`).
- Added M3 Group A/B low-temperature reversal experiment, real Okapi BM25 RAG engine, Hash URL routing, 14 core Vitest engine unit tests, and 1280px/390px responsive polish.
