# Phase 1 — Governance Policies, Risk and Internal Controls

**Programme:** OGH Corporate Development Workflow dated 9 December 2026  
**Phase:** 1 — Corporate Foundation  
**Workstream:** F1_POLICIES — Governance, risk and internal controls  
**Implementation status:** Backend register foundation applied to Supabase and tracked on `main`; schema and transactional checks passed; CEO interface and device acceptance pending.

## Scope delivered

Four empty, company-scoped registers were added:

- `ogh_corporate_policies` — policy metadata, category, purpose, scope, owner, version, lifecycle status, effective/review dates and references.
- `ogh_enterprise_risks` — risk description, category, causes, potential impact, inherent likelihood/impact, calculated inherent score, treatment approach, residual ratings and review status.
- `ogh_internal_controls` — control objective, description, control type, frequency, owner, implementation status and test dates.
- `ogh_control_assessments` — append-only control test history, including method, scope, sample size, outcome, findings and evidence reference.

The data model intentionally separates a policy's lifecycle status from evidence of approval. A record marked approved or active is an entered business assertion; it is not independent proof that a board, regulator or other authority approved it.

## Access and integrity

- RLS is enabled on all four tables.
- All row policies are restricted to authenticated group administrators through `ogh_private.is_group_admin(company_id)`.
- Anonymous users have no table privileges.
- Policies, risks and controls support SELECT, INSERT and UPDATE for the authorised owner; DELETE is not granted.
- Control assessments support SELECT and INSERT only. Existing assessment history cannot be edited or deleted by the client.
- Company/code uniqueness constraints prevent duplicate register identifiers within OGH.
- Risk scores are database-generated from the entered 1–5 likelihood and impact values.
- Assessment rows use a composite control/company foreign key to prevent cross-company associations.
- Three editable registers use the existing timestamp trigger.
- All four registers feed the existing operational audit/event trigger foundation. Control-assessment history is insert-only.
- Foreign-key indexes were added for actor/assessor lookups and company-scoped assessment reads.

## Verification performed

- Confirmed the active OGH company and its single active owner membership.
- Confirmed all four tables exist and have RLS enabled.
- Confirmed expected grants and policies: authenticated owner SELECT/INSERT; UPDATE only on the three editable registers; no client DELETE; no anonymous SELECT/INSERT.
- Ran a transaction as the authenticated owner that created a temporary policy, risk, control and assessment, updated the temporary risk status, and observed the corresponding workflow events.
- Rolled the test transaction back. No test register entries or test audit events were retained.
- Security Advisor still reports four pre-existing RLS-enabled tables without policies and leaked-password protection disabled. These were not changed.
- Performance Advisor still reports pre-existing foreign-key indexing warnings; new indexes were added for the four new registers.

## Not included / safeguards

- No policies, risks, controls, assessments or evidence were seeded.
- No risk ratings, owners, approval references, effective dates or control outcomes were assumed.
- No second approver, employee workflow or maker-checker requirement was introduced.
- No production workflow switch was enabled.
- The CEO interface is not yet connected to these registers. Backend authorisation is enforced by RLS; the interface must retain the existing CEO portal gate.
- No existing company, finance, board, legal, ownership or HR records were modified.

## Next implementation

Build the CEO Governance, Risk & Controls workspace with mobile-friendly policy, risk and control forms, a risk matrix, assessment history and explicit empty states. Then validate the live owner session, RLS boundaries, audit events, deployment and Android display before considering F1_POLICIES acceptance.
