# OGH F2_BUDGETS — Budget Preparation and Performance Management

## Implementation boundary

This delivery improves the existing CEO finance workspace and budget reporting presentation. It does not change the Supabase schema, grants, RLS policies, triggers, records, or production workflow switch.

`OGH_PRODUCTION_WORKFLOWS_ENABLED` remains `false`. Budget, period, account, configuration and journal write handlers remain blocked by the existing global development lock. Journal posting remains unavailable.

## Current data baseline verified before implementation

- One parent company record.
- Eight subsidiary records.
- Zero financial periods.
- Zero chart-of-account records.
- Zero budget versions.
- Zero budget lines.
- Zero journal entries and journal lines.

No sample budgets, accounts, targets, transactions or actual results were created.

## Improvements delivered

- Budget readiness panel identifies missing financial periods, chart of accounts and currency configuration.
- Direct navigation shortcuts open financial periods, chart of accounts and finance configuration.
- Budget KPI cards show budget versions, budget lines, baseline versions and the arithmetic sum of planned amounts.
- Budget register cards show period, subsidiary/group scope, version, status, line count and planned line total.
- Existing budget records can be loaded into the edit form; saving remains blocked.
- A dedicated budget-line register makes account-coded budget lines visible.
- Budget-versus-actual comparison shows budget total, posted actual and budget less actual, plus account type and account-level detail.
- Actuals continue to include posted journals only; draft and void entries are excluded.
- Parent/group-level budget comparisons explicitly disclose that subsidiary journals are excluded; these are not represented as consolidated results.
- Variance is labelled as budget less actual, without making a universal favourable/unfavourable claim.
- CI checks enforce the presence of the budget register, readiness panel and performance renderer.

## Current model limitations — not silently changed

- Each budget version belongs to one financial period.
- Each budget line links one postable account to one planned amount.
- The current schema does not support month-by-month or quarter-by-quarter phasing within a single annual budget.
- The current schema does not store approved-by/approval timestamps; a status of `baseline` must not be interpreted as proof of a formal approval unless the supporting governance evidence exists.
- A parent-level budget's comparison uses parent-level posted journal entries only. It does not consolidate subsidiary actuals.
- Functional/reporting currency and consolidation treatment remain unset/unverified. Arithmetic totals are therefore not certified group financial totals.
- Actuals for balance-sheet accounts are period movements under this comparison, not closing balances.
- No automatic favourable/unfavourable variance classification is made.

## Required setup sequence

1. Confirm the fiscal year and financial-period calendar.
2. Confirm functional and reporting currency, accounting basis and consolidation policy.
3. Establish and review the chart of accounts.
4. Prepare group-level and subsidiary budgets from documented assumptions.
5. Add account-coded lines and retain supporting evidence.
6. Review each proposed budget and record any formal approval outside the application until an appropriate governed approval workflow is separately designed.
7. Populate actuals only through genuine, source-supported accounting entries.
8. Validate budget-to-actual comparisons, subsidiary scope and consolidation limitations before relying on management reports.

## Verification status

The source changes are subject to the Main GitHub Actions validation and deployment workflow. Passing CI verifies source structure and JavaScript syntax; it does not prove live authenticated database behavior or Android device acceptance. Those require a manual CEO-session test after deployment.
