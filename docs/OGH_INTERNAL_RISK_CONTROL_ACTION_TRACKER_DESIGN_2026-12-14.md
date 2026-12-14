# OGH Internal Risk, Control and Corrective-Action Framework

**Status:** Core database lifecycle implemented; frontend changes in review; production write lock remains enabled  
**Prepared:** 14 December 2026  
**Scope:** Internal CEO, authorised subsidiary management and specifically assigned employees

## Objective

Connect enterprise risks, controls, control assessments, corrective actions, completion evidence and independent verification. Public and stakeholder roles must not access these internal registers.

## Existing foundations preserved

- `ogh_enterprise_risks` — risk descriptions, category, inherent/residual likelihood and impact, treatment and review dates.
- `ogh_internal_controls` — control objective, type, frequency, implementation status and test dates.
- `ogh_control_assessments` — append-oriented control test history and outcome.
- `ogh_workflow_events` and `audit_logs` — existing operational audit infrastructure.
- Existing membership governance triggers and role assignments.

Existing risk, control and assessment rows were not deleted or overwritten. These registers were empty when this work began.

## Implemented database changes

### 1. Subsidiary scope

Nullable `subsidiary_id` was added to enterprise risks, internal controls and control assessments. Composite foreign keys enforce company/subsidiary integrity. Null scope means parent-level group record, not access to every subsidiary.

New RLS policies allow an active parent-level owner/group administrator to manage group records and an active `subsidiary_admin` to manage records for the exact subsidiary in their membership. The existing group-admin policies were preserved. No employee, stakeholder or public read access was added to the risk/control registers.

### 2. Risk-control relationship register

New table: `ogh_risk_control_links`.

It records risk/control pairs, relationship type (prevents, detects, mitigates, supports), rationale, effective dates and active/inactive status. Database trigger validation rejects links where risk, control and relationship do not share the same subsidiary scope. Updates are audited through the existing OGH operational audit mechanism. Client-side delete privileges are not granted.

### 3. Corrective-action register

New table: `ogh_corrective_actions`.

It records:
- Unique company-scoped action reference and title.
- Source risk, control and/or assessment.
- Finding, root cause, required action and expected outcome.
- Priority and target date.
- Optional assigned user, validated against an active non-viewer membership in the same company and subsidiary scope.
- Workflow status: open, in_progress, pending_verification, closed or cancelled.
- Completion summary and evidence reference.
- Completion actor/time and independent verifier/time/notes.

Actions created from assessments are accepted only where the assessment outcome is `partially_effective` or `ineffective`. The source control and subsidiary scope are validated by database triggers.

### 4. Corrective-action history

New table: `ogh_corrective_action_events`.

Insert/update events are written by a restricted trigger function. Authenticated clients have SELECT only; they cannot insert, update or delete history rows. The action register does not grant client DELETE. Closed actions are immutable.

### 5. Assignment and completion workflow

- An action must start in `open`.
- It cannot move to `in_progress` until assigned to an active non-viewer member in the same scope.
- Only the assigned member can start work through `ogh_start_corrective_action(uuid)`.
- Only the assigned member can submit completion through `ogh_submit_corrective_action_completion(uuid,text,text)`.
- Completion summary and evidence reference are mandatory.
- Submission moves the action to `pending_verification`.
- An authorised owner, group administrator or subsidiary administrator must independently verify and close the action.
- The verifier must be a different user from the completion submitter, and verification notes are mandatory.
- Closed records cannot be updated or reopened; further work requires a new action.

The employee home workspace now includes an assigned-action list, start-work action and completion-submission form. The employee RLS policy exposes only actions assigned to that authenticated user and active membership.

## Security and access

- RLS remains enabled on all six risk/control/action tables.
- Anonymous users have no SELECT access to corrective actions and no execute access to the privileged completion/start RPCs.
- Authenticated users cannot delete corrective actions or write action event history.
- The assignment check excludes viewer memberships.
- Security-definer functions use fixed `search_path = pg_catalog`, qualified object names and restricted EXECUTE grants.
- Existing membership governance triggers and risk/control group-admin policies were not replaced.
- No real administrators, assignees, risk records, controls, assessments, links or corrective actions were created.

## Frontend changes

The CEO governance workspace adds:
- Group/subsidiary scope selection for risk and control records.
- Risk-control relationship management.
- Corrective-action creation from a risk, control or adverse control assessment.
- Action status, completion evidence and independent verification fields.
- Action history display and the existing assessment follow-up queue.

The employee home workspace shows only assigned actions and supports starting work and submitting completion for review.

All CEO governance writes remain blocked by `OGH_PRODUCTION_WORKFLOWS_ENABLED = false`. This safety lock has not been changed.

## Migrations

- `ogh_enterprise_risk_control_corrective_action_lifecycle`
- `ogh_risk_assessment_scope_and_scoring_guards`
- `ogh_corrective_action_assignee_completion_workflow`
- `ogh_corrective_action_assignment_role_scope_hardening`
- `ogh_risk_control_relationship_audit`
- `ogh_corrective_action_assignee_start_workflow`
- `ogh_risk_action_rls_policy_consolidation_and_rpc_hardening`
- `ogh_risk_control_action_foreign_key_indexes`

## Verification performed

- Supabase migrations applied successfully.
- RLS is enabled on the existing risk/control/assessment tables and all three new tables.
- Policy counts verified: enterprise risks 4, internal controls 4, control assessments 4, risk-control links 3, corrective actions 4, corrective-action events 2.
- Privilege checks confirmed: anon cannot read corrective actions or execute completion RPCs; authenticated clients cannot delete actions or insert action-history rows; authenticated users can execute the controlled completion RPC.
- A transaction-scoped lifecycle test created temporary risk, control, link, assessment and action records, tested database risk scoring, assignment, start, completion submission and rejection of self-verification, then rolled the transaction back. No test records remain.
- Real browser testing and role-by-role tests with actual subsidiary-admin/employee memberships remain release gates.

## Remaining work

1. Complete browser and mobile testing for CEO and employee views.
2. Test cross-subsidiary denial using actual authorised subsidiary-admin accounts when appointed.
3. Add controlled evidence-file linking to OGH's private evidence storage; current action forms record evidence references only.
4. Add a verified-member picker instead of requiring an assignee user UUID in the CEO form.
5. Add risk appetite/tolerance configuration and management-approved risk-band thresholds; scores are currently raw 1–25 products and no risk bands are inferred.
6. Build subsidiary and group risk dashboards, overdue queues and management reporting.
7. Continue policy revision history and formal evidence/approval linkage as a separate workstream.

## Production boundary

The database structures and controlled RPCs are deployed, but the frontend production write lock remains disabled. No actual business activity is implied by the empty registers. Do not enable production writes until CI, browser, mobile, access-scope and security-advisor checks pass and the owner separately approves activation.
