# OGH Governance, Risk and Internal Controls — Target Data Model Blueprint

**Workstream:** F1_POLICIES  
**Status:** Architecture proposal only; not implemented or approved for data entry.  
**Production boundary:** No Supabase schema, grants, RLS policies, triggers, storage buckets, records or production flags were changed.

## 1. Verified current baseline

The existing OGH project currently has:
- 1 parent-company record.
- 8 subsidiary directory records.
- 0 corporate policy records.
- 0 enterprise risk records.
- 0 internal control records.
- 0 control assessment records.
- 0 corporate evidence records.
- 0 workflow event records.

The risk, control, policy, assessment, evidence, workflow-event and subsidiary tables have RLS enabled. Existing risk/control/policy access is governed by group-admin policies using the private OGH authorization helper. The control-assessment table has group-admin SELECT and INSERT policies and an audit trigger; it is not an ordinary mutable record table. The corporate evidence table requires a workstream or milestone reference and is parent-company scoped. It has no subsidiary identifier.

The existing tables are not yet an integrated, entity-aware governance model.

## 2. Proposed relational model

### 2.1 Entity scope on risk and control records

Add nullable `subsidiary_id` to:
- `ogh_enterprise_risks`
- `ogh_internal_controls`

Interpretation:
- NULL means parent-company scope.
- A UUID means the record is scoped to that subsidiary.

Integrity:
- Add composite foreign keys `(subsidiary_id, company_id)` to `subsidiaries(id, company_id)`.
- Add unique composite keys on risk and control IDs with company and scope where required by the relationship model.
- Never accept a free-text subsidiary name as an entity scope.
- Keep historical risk/control records tied to the entity and effective dates that applied when the record was created.

Control assessments already reference controls with a composite `(control_id, company_id)` foreign key. Their entity scope can be derived from the control; an additional scope column is not required unless a later reporting/security design demonstrates a need.

### 2.2 Risk-to-control mapping

Proposed table: `ogh_risk_control_links`.

Core fields:
- id, company_id, risk_id, control_id
- relationship_type (for example mitigates, detects, prevents, monitors)
- rationale
- effective_from, effective_to
- status
- created_by, created_at, updated_at

Integrity:
- Composite foreign keys must bind both risk and control to the same company.
- A controlled database check/trigger must ensure the risk and control have matching entity scope.
- Enforce valid effective dates and prevent duplicate active relationships.
- Do not assume that a control mitigates a risk merely because the two records exist.

### 2.3 Corrective-action register

Proposed table: `ogh_control_remediation_actions`.

Core fields:
- id, company_id, action_code
- originating assessment_id (required where arising from a control test)
- optional risk_id and control_id for risk-treatment or incident-originated actions
- finding_summary, severity, action_description
- accountable_role (not an invented person's name)
- opened_at, due_date, status, progress_notes
- closure_rationale, closure_evidence_id, closed_at, closed_by
- created_at, updated_at

Lifecycle:
- Open → In progress → Pending validation → Closed, with Blocked and Cancelled where justified.
- Overdue is a derived reporting condition, not a substitute status.
- Closing requires a documented rationale and evidence reference.
- Reopening preserves the previous closure event and reason.
- No second-person or maker-checker approval is required. The single authorised OGH owner may manage and close actions within their authority.
- Keep a separate append-only action-event history for material status, due-date, owner-role and closure changes.

### 2.4 Policy version history

Proposed table: `ogh_corporate_policy_versions`.

Each version is an immutable snapshot of:
- policy_id, company_id, version_label
- title, category, purpose, scope, policy_owner
- policy text/content
- approval reference, effective date, review due date
- recorded_by, recorded_at

Rules:
- Unique version label per policy.
- Existing policy register can remain the current-policy index.
- Updates create a new snapshot; previous versions are not overwritten.
- Ordinary authenticated access must not UPDATE or DELETE version history.
- A policy becomes approved/active only when an actual approval instrument and effective date exist.

### 2.5 Evidence relationships

Use typed junctions, not a generic polymorphic foreign key:
- `ogh_policy_version_evidence`: policy_version_id + evidence_id + company_id + evidence_purpose.
- `ogh_control_assessment_evidence`: assessment_id + evidence_id + company_id + evidence_purpose.
- `ogh_remediation_evidence`: action_id + evidence_id + company_id + evidence_purpose.

The existing `ogh_corporate_evidence` table is parent-company scoped and requires a workstream or milestone. Do not use it to store subsidiary evidence with free-text labels. Subsidiary evidence needs the previously designed legal-entity evidence model, private storage and entity-aware RLS before uploads are enabled.

## 3. Security and audit design

- RLS enabled on every new table in exposed schemas.
- Explicit least-privilege GRANTs; do not assume an RLS policy alone makes a table accessible.
- Reuse the existing parent-level group-admin authorization model and private helper functions; do not expose helper functions or weaken broad policies.
- Use composite company/entity foreign keys to prevent cross-company and cross-subsidiary references.
- Default to SECURITY INVOKER, fixed search_path and no new public SECURITY DEFINER functions.
- Append-only history tables deny normal UPDATE/DELETE to authenticated clients.
- Add audit triggers using the established OGH operational audit mechanism, with a tested rollback path.
- Review indexes, uniqueness, Data API exposure, storage policies, signed download URLs and service-role isolation.
- Keep immutable audit events read-only in the browser.
- No multi-person approval requirement is introduced.

## 4. Migration and testing sequence

1. Confirm the legal entity master and subsidiary scope model, including how parent scope is represented.
2. Prepare a single reviewed migration with constraints, indexes, RLS, grants, triggers and rollback notes.
3. Validate all composite foreign keys and cross-scope rejection cases.
4. Test single-owner SELECT/INSERT/UPDATE access where appropriate; confirm anon and unrelated users are denied.
5. Verify immutable history cannot be updated/deleted through the client.
6. Verify audit events capture the intended changes and do not expose sensitive evidence.
7. Run Supabase security/performance advisors and inspect query plans.
8. Only after explicit approval, implement narrowly scoped production writes. Do not switch on the global production workflow flag by default.

## 5. Current boundary

This is a design artifact only. Existing registers remain empty. No schema or policy changes have been made. `OGH_PRODUCTION_WORKFLOWS_ENABLED = false` remains unchanged.
