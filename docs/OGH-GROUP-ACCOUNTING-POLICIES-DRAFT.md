# OGH Group Accounting Policies — Working Draft

## Purpose and status
This document proposes a common accounting-policy framework for Ochii Global Holdings Ltd. and its eight subsidiaries. It is a working draft only. It is not approved, effective, or loaded into Supabase.

The draft provides consistency for future entity-level bookkeeping and management reporting. It does not determine the applicable reporting framework, statutory classification, tax treatment, or sector-specific accounting requirements.

## Proposed policy register
Sixteen draft policies are presented in CEO Finance > Setup & Policies:

1. OGH-ACC-001 — Reporting framework and accounting basis
2. OGH-ACC-002 — Revenue recognition
3. OGH-ACC-003 — Operating expenses and accruals
4. OGH-ACC-004 — Cash, bank and treasury
5. OGH-ACC-005 — Trade receivables and impairment
6. OGH-ACC-006 — Inventory and biological assets
7. OGH-ACC-007 — Property, plant and equipment
8. OGH-ACC-008 — Intangible assets and software
9. OGH-ACC-009 — Leases and right-of-use assets
10. OGH-ACC-010 — Foreign currency transactions
11. OGH-ACC-011 — Intercompany transactions and balances
12. OGH-ACC-012 — Taxation and statutory obligations
13. OGH-ACC-013 — Provisions, contingencies and commitments
14. OGH-ACC-014 — Accounting estimates, errors and changes
15. OGH-ACC-015 — Period close and financial reporting
16. OGH-ACC-016 — Consolidation and group reporting

## Agreed design inputs (not yet activated)
- Financial year: 1 January–31 December.
- Functional currency: USD.
- Reporting currency: USD.
- Accounting basis: accrual.
- Consolidation method: pending determination until legal ownership and control of each subsidiary is documented and verified.

## Important application notes
- Revenue recognition must be based on the relevant contract, performance/delivery obligations and applicable reporting framework, not cash receipts alone.
- Agriculture may require separate assessment of biological assets, harvested produce and inventory. Healthcare and other regulated activities may need batch, expiry, quality and sector-specific controls.
- Fixed-asset accounting should retain asset-level evidence, useful lives, residual values, in-service dates, depreciation and impairment assessments.
- Technology and development expenditure is not automatically capitalisable.
- Foreign currency accounting in USD does not remove Kenyan local-currency tax, statutory, banking or regulatory requirements.
- Intercompany records must identify both legal entities and be reconciled. Consolidation/elimination must not be assumed before the group's legal control structure and accounting scope are determined.
- Tax and reporting requirements must be reviewed for each legal entity and jurisdiction.

## Review required before adoption
A qualified accountant and relevant legal/tax advisers should review:
1. The applicable financial reporting framework for the holding company and each subsidiary.
2. Whether each proposed policy needs entity-specific or sector-specific supplements.
3. Recognition, measurement, presentation and disclosure requirements.
4. Kenyan tax, statutory reporting and record-retention obligations.
5. Materiality thresholds, useful-life schedules, impairment methodology and close timetable.
6. Policy ownership, version control, effective dates and future change history.

## Current implementation boundary
- The 16 policy proposals are visible in CEO Finance > Setup & Policies.
- They are not rows in `public.ogh_accounting_policies`.
- No policy is active or effective.
- The existing policy register and save form remain unchanged.
- No Supabase table, column, RLS policy, grant, trigger or record has been modified.
- `OGH_PRODUCTION_WORKFLOWS_ENABLED` remains `false`.

## Verification
The main workflow checks for the draft panel, policy codes and key safeguards. Automated validation does not equal accounting approval or manual mobile acceptance.
