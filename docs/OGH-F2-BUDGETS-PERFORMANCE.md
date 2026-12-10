# OGH F2_BUDGETS — Budget Planning and Performance Management

## Scope

This release establishes versioned group-level and subsidiary budget registers and a read-only budget-versus-actual view in the CEO Finance workspace. It builds on the existing Phase 1 chart of accounts, financial periods, journal ledger and subsidiary register.

## Database objects

### `public.ogh_budgets`
Stores budget headers with company and optional subsidiary scope (null subsidiary means parent/group-level budget), financial period, budget code/name, version, status, assumptions, notes, creator and timestamps. Status values are `draft`, `proposed`, `baseline`, `superseded`, and `archived`. Budget codes are unique per company; versions are unique per scope and period; at most one baseline designation is permitted per scope and period.

A `baseline` is an internal system designation for comparison. It is not, by itself, evidence of board approval, shareholder approval, funding or an enforceable spending authority.

### `public.ogh_budget_lines`
Stores planned amounts by budget and chart-of-accounts entry, with notes, creator and timestamps. One line is permitted per account per budget. Planned amounts must be non-negative.

## Reporting behaviour

- Budget versus actual compares planned amounts to posted journal lines for the budget's financial period and account.
- Account actuals use the chart-of-accounts `normal_balance` field to present positive amounts in the account's normal direction.
- Draft and void journals are excluded.
- A subsidiary budget compares only journals tagged to that subsidiary.
- A group-level budget compares only parent-level journals where `subsidiary_id` is null. It does not aggregate subsidiary ledgers or claim consolidated group results.
- Variance is displayed as planned amount less actual amount.
- Actuals are calculated live; no actual performance snapshots or invented figures are stored.

## Security and operational controls

- Both tables have RLS enabled and one group-administrator policy using `ogh_private.is_group_admin(company_id)`.
- Anonymous access is revoked.
- Authenticated access is SELECT, INSERT and UPDATE only; DELETE is not granted.
- Updated-at and operational audit triggers are installed.
- No new public views, functions or broad grants were added.
- Global `OGH_PRODUCTION_WORKFLOWS_ENABLED` remains false. UI save/update handlers remain blocked by the existing development lock.
- No budget headers, budget lines, amounts, periods, accounts or sample data were seeded.

## Limitations

- Financial periods and chart-of-account classifications must be established from real accounting decisions before meaningful budgets can be entered.
- Budget amounts are stored as non-negative planned values per account; account normal balance controls the sign convention for actuals.
- No monthly allocation, cash-flow forecast, scenario modelling, foreign-currency translation, tax modelling or automated consolidation is included.
- Parent-level budget comparisons do not include subsidiary activity.
- Budget status `baseline` is an internal comparison designation, not proof of formal approval or authority to spend.
- This is a planning and management tool, not a substitute for audited financial statements or a formally approved corporate budget.

## Acceptance checks

1. Both tables exist and have RLS enabled.
2. Anonymous SELECT is unavailable; authenticated SELECT/INSERT/UPDATE are granted; authenticated DELETE is not granted.
3. One group-admin policy and audit/update triggers exist on each table.
4. Both registers are empty after deployment.
5. CEO workspace loads budgets and lines from the existing company scope.
6. Budget-versus-actual excludes draft and void journals and uses account normal-balance convention.
7. Group-level comparisons remain parent-only and do not claim consolidated results.
8. All write actions remain blocked by the global development lock.
