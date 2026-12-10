# OGH Group Financial Calendar — Working Draft

## Purpose
Define a consistent calendar for accounting, management reporting, budget periods and financial close across Ochii Global Holdings Ltd. and its subsidiaries.

## Agreed framework
- Financial year: 1 January to 31 December.
- Functional currency: USD (user-confirmed design decision; not yet activated in Supabase).
- Group reporting currency: USD (user-confirmed design decision; not yet activated in Supabase).
- Accounting basis: accrual (user-confirmed design decision; not yet activated in Supabase).
- Consolidation method: pending determination until legal ownership and control are documented and verified.

## Period architecture
- Twelve monthly accounting periods per financial year.
- Q1: January–March.
- Q2: April–June.
- Q3: July–September.
- Q4: October–December.
- The annual reporting period is 1 January–31 December.
- Proposed period codes use `OGH-YYYY-MM`, for example `OGH-2027-01`.
- Each monthly period has a first calendar day start and the actual last calendar day end, including leap-year February.
- Quarters and the annual year are reporting groupings, not overlapping posting periods. This avoids posting the same transaction into both a month and a quarter/year period.

## Close-process design
The period close checklist should eventually cover:
1. Bank and cash reconciliations.
2. Receivables, payables and control-account reconciliations.
3. Accruals and prepayments.
4. Inventory and biological-asset valuation where applicable.
5. Fixed-asset additions, depreciation and impairment.
6. Intercompany balances and reconciliation.
7. Tax and statutory balances, including applicable Kenyan requirements.
8. Review of management accounts and variance explanations.
9. Documented close review and evidence retention.
10. Period close and subsequent lock under a controlled, authorised process.

## Current implementation
- CEO Finance > Periods now displays a year-selectable working calendar draft.
- The year preview covers 2026–2030, with 2027 selected by default as the next full calendar year from December 2026.
- Month boundaries are generated using UTC calendar dates, including leap years.
- The UI explicitly labels the rows as not created.
- Quarter and year groupings are described as reporting groupings only.
- The existing database-backed financial-period register and period creation form are unchanged.
- No financial periods have been inserted, closed or locked.
- No Supabase schema, RLS policy, grant, trigger or record has been changed.
- `OGH_PRODUCTION_WORKFLOWS_ENABLED` remains `false`.

## Decisions still required before activation
1. Confirm the proposed period-code convention.
2. Confirm whether the group and each legal entity will use the same calendar year.
3. Review the close checklist with the accounting lead or qualified accountant.
4. Confirm statutory and tax reporting calendars applicable to each Kenyan entity.
5. Separately authorise creation of period records only after the above are settled.

## Verification limits
Automated checks verify that the draft calendar, year selector, date-generation function, not-created status and production write lock remain present. This does not constitute accounting approval, live period creation or manual Android acceptance.
