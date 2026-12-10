# OGH Group Ownership and Consolidation Framework — Working Draft

**Status:** Design only; not verified, approved or active.  
**Scope:** CEO Finance → Group Scope.  
**Database impact:** None. No schema, RLS, grants, triggers, records or settings changed.

## Purpose

Establish a controlled evidence path for determining the legal ownership, beneficial ownership, governance rights, control and accounting treatment of the eight subsidiary records held under Ochii Global Holdings Ltd.

The existence of a company or subsidiary row in the application is not evidence of incorporation, legal ownership, operational activity, control or accounting consolidation.

## Current verified database baseline

At the time of implementation:
- companies: 1 row.
- subsidiaries: 8 rows.
- ogh_consolidation_scope: 0 rows.
- ogh_control_assessments: 0 rows.
- ogh_corporate_evidence: 0 rows.

The eight subsidiary directory records are OGH Agri Ventures, OGH Capital Markets, OGH Energy, OGH Financial Services, OGH Healthcare Group, OGH Infrastructure, OGH Media and OGH Technologies. Their directory status is an application status only.

## Assessment sequence

1. **Identify legal entities.** Obtain incorporation certificates and current official registry extracts. Confirm exact legal names, registration numbers, jurisdictions and current status.
2. **Establish legal ownership.** Inspect current registers of members/shareholders, share certificates, allotments, transfers, share classes and effective dates.
3. **Establish beneficial ownership.** Review required beneficial ownership records and any nominee, trust, pledge or other arrangements affecting rights.
4. **Assess governance and control.** Review constitutional documents, shareholder agreements, voting arrangements, board appointment/removal rights, reserved matters and who directs relevant activities.
5. **Determine accounting treatment.** Apply the relevant financial reporting framework to the facts. Consider control, joint control, significant influence or another applicable relationship. Do not infer the result from a percentage alone.
6. **Document and maintain.** Link the conclusion to dated evidence, responsible assessment, effective dates, changes and any unresolved dispute.

## Evidence checklist

- Certificate of incorporation and current official registry extract.
- Register of members/shareholders and share certificates.
- Share allotment, transfer and capital event records.
- Articles of association and shareholder agreements.
- Voting agreements, reserved matters and other substantive rights.
- Board appointment and removal rights and relevant board records.
- Beneficial ownership filings and relevant nominee/trust arrangements.
- Effective dates, changes, restrictions, pledges or disputes.

## Accounting and reporting safeguards

- Consolidation method remains **to be determined** pending legal ownership and control evidence.
- Do not combine parent and subsidiary balances as group results until the reporting perimeter and accounting basis are documented.
- Maintain parent-only and subsidiary-only reporting separately until a supported consolidation conclusion exists.
- A future consolidation process must address consistent accounting policies, reporting dates, intercompany reconciliations and eliminations, non-controlling interests where applicable, acquisition accounting and foreign currency translation where applicable.
- The proposed USD functional/reporting currency and January–December calendar are design decisions, not active accounting settings. USD does not remove Kenyan statutory or tax reporting obligations.
- Obtain qualified accounting and Kenyan legal/company-secretarial review before approving any legal or accounting conclusion.

## User interface implementation

The Group Scope tab now displays:
- A four-part assessment model: legal ownership, control, accounting treatment and evidence/effective dates.
- A matrix generated from the live eight-subsidiary directory, explicitly showing shareholder not evidenced, ownership unverified, control not assessed, accounting treatment pending and evidence not recorded.
- A documentary evidence checklist and accounting decision safeguards.
- A current-state warning reflecting the database baseline above.

The existing database-backed scope form and register remain in place. Existing production write protection remains active; this draft does not create or update records.

## Explicit exclusions

This implementation does not:
- Declare any subsidiary legally owned or controlled by OGH.
- Assign ownership percentages.
- Select full, equity, proportionate or excluded accounting treatment for any entity.
- Create consolidation-scope, control-assessment or evidence records.
- Activate finance settings, accounting policies or production workflows.
- Change any Supabase schema, RLS policy, grant, trigger or data record.

## Next evidence-led step

Obtain the legal documents for the parent company and each subsidiary, then assess and record the ownership chain one entity at a time. Only after the evidence review should any scope record or consolidation method be populated.
