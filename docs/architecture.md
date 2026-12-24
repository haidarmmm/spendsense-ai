# Architecture and agent design

## Agent boundary
The optional model selects structured tools; a deterministic backend validates the input and performs allowed operations. Expense intake and analysis are separate workflows. Analysis cannot invoke a ledger-writing tool. A receipt can create a proposal, and only a human-confirmed draft is committed to the ledger. Unknown intents request clarification.

## Insight rules
- Budgets: per currency and per month; near at 80%, over at 100%. Refresh-driven notifications in the dashboard.
- Comparisons: current month-to-date versus equivalent elapsed days of the previous month, with full previous month available separately.
- Recurrence: three consecutive months, exactly one same normalized description per month, amount spread at most 15% of the rounded mean, date-of-month spread at most eight days; the latest observation must be at least as recent as the previous month.
- Unusual expense: at least three times the historic category median, with five or more prior category records.
- Forecast: average of recorded totals from the last three completed months, only when each has data. This is not a prediction of actual future bills.
- Scope: six previous months plus current month; refuse analysis beyond 5,000 records rather than silently truncate.
- Currency: amounts remain in the original currency and integer minor units.

## Private application controls
Cloudflare Access verification, scoped D1 queries, user and role checks, bounded inputs, duplicate detection and atomic draft approval are part of the private Worker. The optional provider pilot is administrator-only, explicitly enabled, budget-gated and intended for synthetic test documents. Original attachments are not persisted by SpendSense. Local allowance reservations are not provider billing caps. PDF screening is not a complete malware scanner.

The public module contains only portable analytics and intent routing. It expects caller-authorized, validated data; it is not a standalone multi-user service.
