# OGH F2_ACCOUNTING — Financial Statement Reporting

## Scope

This release extends the existing F1_FINANCE accounting workspace with a read-only management reporting layer. It does not create a second ledger, add accounting records, or enable live finance workflows.

## Reports added

- Income Statement: calculates revenue, contra-revenue, expenses, contra-expenses and net profit/loss from posted journal lines.
- Statement of Financial Position: calculates asset, contra-asset, liability, contra-liability, equity and contra-equity balances as at a selected date.
- Trial Balance: retains the existing posted-only debit/credit report.
- Filters: financial period, subsidiary, income statement start date and reporting end/position date.
- Reporting readiness warnings: missing functional/reporting currency, empty chart of accounts, absence of posted journals, and unverified or pending subsidiary consolidation treatment.

## Calculation rules

- Only journal entries with status `posted` are included. Draft and void entries are excluded.
- Income statement activity is restricted to the selected date range and optional subsidiary/period filters.
- Statement of Financial Position uses all posted activity through the selected reporting date for the selected subsidiary, or all group ledger entries when no subsidiary is selected.
- Debit/credit signs are normalised using the account type:
  - Revenue: credit less debit.
  - Contra-revenue: debit less credit.
  - Expense: debit less credit.
  - Contra-expense: credit less debit.
  - Asset: debit less credit.
  - Contra-asset: credit less debit.
  - Liability and equity: credit less debit.
  - Contra-liability and contra-equity: debit less credit.
- The reports use the existing finance account classifications. They do not infer account classifications or opening balances.

## Data retrieval

Journal entries and journal lines are fetched in pages of 1,000 rows, avoiding the previous 100-journal limit in the finance workspace. The existing account, period, subsidiary, policy and settings reads remain unchanged.

## Security and operational controls

- No new database tables, views, functions, policies, or grants were required.
- Existing Supabase RLS policies remain unchanged.
- Reports are read-only and execute through the authenticated CEO finance workspace.
- The global `OGH_PRODUCTION_WORKFLOWS_ENABLED` switch remains false.
- No financial records, chart-of-account entries, opening balances, currencies, periods, journals, or sample values were seeded.
- No consolidated group financial statements are claimed. The UI warns when subsidiary consolidation treatment or ownership evidence is pending/unverified.
- The reports are management views and are not represented as audited financial statements.

## Known limitations

- The statement of financial position is only as complete as the posted ledger history. Opening balances must be entered from verified source records before it can be relied upon as a complete position.
- The reports do not perform foreign-currency translation, tax computation, cash-flow classification, or intercompany eliminations.
- Group-wide totals are not equivalent to consolidated financial statements until ownership, control, consolidation method and subsidiary reporting data are established.
- No actual financial performance can be inferred while the ledger remains empty.

## Acceptance tests

1. Finance workspace loads only for the CEO portal and through existing RLS.
2. Reports exclude draft and void journal entries.
3. Income Statement applies the selected date range and optional period/subsidiary filters.
4. Statement of Financial Position applies the selected as-at date and optional subsidiary filter.
5. Trial Balance remains available and posted-only.
6. Empty ledger displays clear no-data states rather than zero-valued invented financial performance.
7. Missing configuration and consolidation evidence display readiness warnings.
8. No save, update, posting, or other write path is added by this reporting layer.
