# SpendSense AI — Proactive Financial Intelligence Agent

**Haidar Merhej | AI Product & Platform Engineering**

SpendSense AI is a bilingual personal expense assistant designed to turn everyday expense entries into structured, reviewable records and actionable spending insights. The latest Phase 5 implementation adds a read-only analysis agent and dashboard-based proactive alerts.

This repository is a **hybrid portfolio release**: a technical case study and a runnable, MIT-licensed analytics module adapted from the private application. It is not the full hosted product.

## What the application implements

| Workflow | Capability |
|---|---|
| Capture | English/Arabic text intake and manual review drafts; optional image/PDF extraction pilot |
| Review | Editable proposals, duplicate checks, explicit confirmation, discard and ledger export |
| Understand | Read-only spending queries, category breakdowns and month-to-date comparisons |
| Monitor | Per-currency budgets and dashboard alerts at 80% and 100% |
| Detect | Rule-based recurring expense candidates and unusual expenditure |
| Forecast | Three completed months of recorded spending as a baseline, when available |
| Personalize | User-managed exact-description category preferences |
| Protect | Cloudflare Access JWT checks, scoped accounts, validation, request limits and usage reservations |

## Architecture

```mermaid
flowchart TD
  U["Responsive browser: EN / AR"] --> A["Cloudflare Access"]
  A --> W["Worker: identity and policy"]
  W --> T["Text / receipt intake"]
  T --> P["Validated expense proposal"]
  P --> H["Human review"]
  H --> D[("D1: tenant-scoped ledger")]
  W --> Q["Read-only question router"]
  Q --> I["Deterministic analytics"]
  D --> I
  I --> R["Reports, budget alerts and insights"]
  T -. "Opt-in administrator pilot" .-> O["OpenAI Responses API"]
  Q -. "Optional intent selection" .-> O
  O -. "Structured tool proposals" .-> W
```

The model proposes a structured operation; the Worker validates it and controls authorization. The analysis path accepts read-only tools only, and the ledger stays local to the application for analysis. Budget alerts are evaluated when the dashboard refreshes, not continuously in the background.

## Run the public demo

Requires Node.js 24 or later. No dependencies, API keys, database or network access.

```bash
npm test
npm run demo
```

The [analytics module](src/insights.ts) accepts synthetic expense rows and per-currency budgets as input, returns structured insights, and routes common English/Arabic questions. Amounts use integer minor units (e.g., AED 25.00 = 2500); no currency conversion is performed.

Demo: AED 105.00 of a synthetic AED 120.00 monthly budget produces an 88% near-budget alert. Three months of matching AED 25.00 entries produce a recurring-expense candidate; USD expenses remain separate.

## Verification

- Private Phase 5 build and all **five integration suites** passed in a fresh local run on 24 December 2026, with mocked provider responses and local SQLite.
- All **four public analytics tests** passed; demo ran successfully.
- Private staging has been deployed behind Cloudflare Access; historical deployment checks recorded unauthorized redirects and disabled paid AI.
- Live provider inference, authenticated browser/mobile/RTL validation, formal penetration testing and production load testing remain outstanding.
- The public demo is not a finance service and has no authentication, storage, or live provider integration.

See [design and guardrails](docs/architecture.md) and [verification details](docs/verification.md).

## Publication and license

The code and documentation in this public repository are MIT-licensed. Commercial application source, private staging configuration, production credentials, personal financial information and integration secrets are intentionally excluded. This release demonstrates engineering decisions without exposing the hosted system.

[Engineering portfolio](https://github.com/haidarmmm/portfolio)
