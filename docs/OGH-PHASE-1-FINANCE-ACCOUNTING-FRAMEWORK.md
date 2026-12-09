# OGH Phase 1 — Group Accounting and Reporting Framework

**Workstream:** F1_FINANCE  
**Priority:** Critical  
**Roadmap phase:** Phase 1 — Corporate Foundation  
**Implementation stage:** Backend schema and controls established; operating records and interface not yet configured.

## Purpose

Establish the database foundation for group accounting, financial periods, the chart of accounts, journal processing, accounting policies, and subsidiary consolidation scope. This implementation creates structures and controls only. It does not create financial balances, transactions, policies, reporting periods, or ownership percentages.

## Database objects

| Object | Purpose |
|---|---|
| `ogh_finance_settings` | Stores configurable functional/reporting currency, fiscal-year start month, accounting basis, consolidation method, effective date, and setup status. Fields remain unset until formally determined. |
| `ogh_accounting_policies` | Stores policy code, title, area, policy text, effective dates, lifecycle status, and linked corporate evidence. |
| `ogh_financial_periods` | Defines non-overlapping financial periods and their open, closed, or locked state. |
| `ogh_finance_accounts` | Supports a hierarchical chart of accounts, account classification, normal balance, and posting/active controls. |
| `ogh_consolidation_scope` | Records subsidiary consolidation treatment, optional verified ownership percentage, effective dates, evidence, and verification status. |
| `ogh_journal_entries` | Stores journal header, subsidiary scope, period, date, reference, lifecycle status, and reversal relationship. |
| `ogh_journal_lines` | Stores debit/credit lines linked to company-scoped accounts and journal entries. |

## Controls implemented

- Row Level Security is enabled on all seven finance tables.
- Authenticated write access is limited by the existing group-administrator predicate; anonymous access is not granted.
- The existing operational audit trigger captures inserts, updates, and deletes in the audit log, with workflow events for record creation, deletion, and status changes.
- Financial periods cannot overlap within a company.
- A period containing journal entries cannot be deleted or have its date range changed.
- A period cannot be closed or locked while draft journals remain. A locked period is immutable.
- Journal entries must be created as drafts and must belong to an open period whose date range contains the journal date.
- Posting requires at least two lines, positive equal debit and credit totals, and active/postable accounts.
- A posted journal is immutable. Corrections must use a separate reversal journal.
- A reversal must reference an original posted journal and exactly reverse its amounts by account.
- Journal lines can only be changed while their parent journal remains a draft.
- Company-scoped foreign keys prevent cross-company journal/account/period references.
- Account hierarchy controls prevent circular parent-child relationships and prevent a parent account from being made postable while it has children.
- No second approver or additional employee account is required; the existing authorised single-operator owner path remains in place.

## Configuration intentionally not assumed

The following remain unset pending formal decisions and supporting evidence:

- Functional and reporting currency
- Fiscal-year start month
- Accounting basis
- Group consolidation method
- Chart-of-accounts codes and balances
- Financial periods and opening balances
- Subsidiary consolidation treatment and ownership percentages
- Accounting policy wording and effective dates

Kenyan location alone is not used to assume a reporting currency or accounting treatment. No subsidiary ownership percentage or consolidation classification is inferred.

## Verification

The schema was applied to the existing OGH Supabase project. Rolled-back tests under the authenticated owner context exercised finance-record creation, balanced journal posting, exact reversal posting, prevention of period closure with draft journals, overlapping-period rejection, posted-journal immutability, rejection of unbalanced posting, draft-line deletion, account-hierarchy cycle prevention, non-postable parent enforcement, and recording of the period-closing operator. A separate transaction confirmed finance record changes reached the audit log and creation events reached the immutable workflow-event table. Test transactions were rolled back; no test finance records or test audit events were retained.

## Remaining work in F1_FINANCE

1. Review and formally determine the accounting settings.
2. Define and approve the chart-of-accounts structure before loading any accounts.
3. Establish financial periods using the confirmed fiscal calendar.
4. Document accounting policies and link verified evidence.
5. Determine subsidiary consolidation treatment from verified ownership/legal records.
6. Build the CEO finance interface for configuration, account management, period control, journal entry, and reporting.
7. Add report queries only after source data and accounting policy are established.

**Production workflows remain disabled.** This backend foundation does not activate payments, banking integrations, fundraising, investor transactions, or public financial disclosures.
