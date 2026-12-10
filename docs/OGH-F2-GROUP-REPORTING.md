# OGH F2_GROUP_REPORTING — Group Performance & Reporting

## Purpose

Provide the CEO with a read-only, group-level management view across the existing OGH subsidiary and commercial-operation registers. The workspace is designed to expose record coverage and operational status without inventing performance or financial results.

## Data sources

The workspace reads existing company-scoped records from:

- `subsidiaries`
- `ogh_subsidiary_business_plans`
- `ogh_budgets` and `ogh_budget_lines`
- `ogh_journal_entries`
- `ogh_procurement_requests` and `ogh_purchase_orders`
- `ogh_assets` and `ogh_asset_maintenance`
- `ogh_finance_settings`
- `ogh_consolidation_scope`

It uses the existing authenticated CEO session and the existing Supabase row-level security policies. No new tables, views, policies, grants, functions or migrations are introduced by this workspace.

## Dashboard coverage

- Group and subsidiary record counts.
- Business-plan version counts.
- Budget version and budget-line counts.
- Posted journal-entry counts.
- Procurement-request and purchase-order counts.
- Productive-asset and maintenance-record counts.
- Subsidiary-level comparison table.
- Record status distribution by register.
- Reporting configuration and data-completeness warnings.
- Subsidiary filter and manual refresh.

Purchase orders are attributed to subsidiaries through their linked procurement request. Maintenance records are attributed through their linked asset. Parent-level records are shown separately where applicable.

## Financial reporting safeguards

- This overview does not sum monetary values across subsidiaries or currencies.
- It does not present budget targets as actual expenditure or commitments.
- Posted journal records are distinguished from draft or other journal statuses.
- Budget-versus-actual calculations remain in the Finance workspace, where the comparison is scoped to a budget's financial period, subsidiary and account lines.
- Consolidated financial statements must not be represented as verified until the reporting currency, accounting basis, consolidation method and subsidiary consolidation scope have been formally established and supported by evidence.
- These management views are not audited financial statements.

## Security and production boundary

- The workspace is exposed through the CEO Command Centre only.
- Reads use existing RLS-protected tables and the signed-in CEO session.
- The workspace contains no insert, update, delete, upsert, journal-posting or approval action.
- `OGH_PRODUCTION_WORKFLOWS_ENABLED` remains `false`.
- No Supabase schema or security policy was changed for this implementation.
- No sample transactions, budgets, assets, suppliers, business plans or performance results were seeded.

## Baseline observed during implementation

At implementation inspection, the database returned eight subsidiary records. The following relevant operating and finance registers contained no records: business-plan versions, budget versions, budget lines, journal entries, journal lines, procurement requests, purchase orders, productive assets and maintenance records. Therefore, the dashboard must show zero-record states and reporting limitations rather than imply that the subsidiaries are already trading or producing financial results.

These counts are an implementation-time observation, not a permanent assertion; the dashboard reads live records on each refresh.

## Completion and acceptance

The reporting workspace and CI assertions are implemented in the Main source. Automated HTML/JavaScript validation and GitHub Pages deployment must pass before release is treated as deployed. Android acceptance remains necessary to confirm the CEO menu shortcut, filter, refresh action, table scrolling and empty states.

The corporate workstream status `F2_GROUP_REPORTING` remains `not_started` until genuine reporting data and operating evidence exist and the workstream's substantive deliverables can be assessed. Building a reporting interface alone does not establish consolidated group performance.
