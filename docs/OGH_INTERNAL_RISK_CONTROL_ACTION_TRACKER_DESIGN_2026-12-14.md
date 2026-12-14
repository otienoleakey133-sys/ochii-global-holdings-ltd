# OGH Internal Risk, Control and Corrective-Action Design

**Status:** Design proposal — not deployed to Supabase  
**Prepared:** 14 December 2026  
**Scope:** Internal CEO and authorised subsidiary-management workspaces only

## Objective

Complete the management loop between enterprise risks, internal controls, control testing, remediation, evidence and independent closure. Public and stakeholder views must not expose these registers.

## Existing foundation verified

The current OGH database already contains:

- `ogh_enterprise_risks` — company-scoped risk register with inherent and residual scoring fields.
- `ogh_internal_controls` — company-scoped control register.
- `ogh_control_assessments` — append-oriented control test history with outcome, findings, due date and evidence reference.
- `ogh_corporate_policies` — policy metadata and version label.
- `ogh_corporate_evidence` — evidence metadata and review fields.
- `ogh_workflow_events` — company/subsidiary-scoped workflow event history.

These are existing structures. Do not replace them or loosen their current RLS policies.

## Functional gaps to close

1. Risks and controls need subsidiary scope, not only parent-company scope.
2. Risks and controls need an explicit many-to-many relationship.
3. An ineffective or partially effective assessment needs a real corrective-action record, not only a due-date note.
4. Corrective actions need accountable assignment, target date, status, action notes, evidence, and independent verification before closure.
5. Policy version labels need immutable revision history and supporting evidence links.
6. Evidence should be linkable to the relevant risk, control, assessment, corrective action, policy revision, or governance decision.
7. Management needs consolidated and subsidiary-filtered reporting without exposing internal data to public or stakeholder roles.

## Proposed data model

### A. Subsidiary scope

Add nullable `subsidiary_id` to existing risk, control and assessment records for backward compatibility. Enforce company/subsidiary consistency with composite foreign keys. A null subsidiary means parent-level scope; it must not be interpreted as access to every subsidiary.

### B. Risk-control mapping

Create a junction register with:
- company_id and subsidiary_id;
- risk_id and control_id;
- relationship type (mitigates, detects, prevents, or supports);
- rationale and effective dates;
- created_by and timestamps.

Use composite foreign keys so a risk from one subsidiary cannot be linked to a control belonging to another.

### C. Corrective-action register

Create a dedicated register with:
- company_id and subsidiary_id;
- unique action reference;
- source assessment and source control references;
- concise finding and root-cause analysis;
- required action and expected outcome;
- priority and target completion date;
- accountable membership reference (not a free-text invented person);
- status: open, in_progress, pending_verification, closed, or cancelled;
- completion statement and evidence references;
- submitted_by, verified_by, verified_at, created_at and updated_at.

Closure must require evidence and an independent verifier. The person who submits completion must not verify their own action. Closed records must not be silently overwritten; changes should be recorded in workflow history.

### D. Policy revision history

Preserve the current policy register as the current metadata view. Add immutable revision records containing policy_id, version label, change summary, full policy content or controlled document reference, approval reference, effective date, evidence link, recorded_by and timestamps. A revision is not approved merely because it exists.

### E. Evidence relationships

Use a constrained evidence-link register rather than unconstrained polymorphic references. Each link must identify one supported entity type and its UUID, enforce company and subsidiary scope, and preserve evidence review status. Storage paths must remain private and must not be exposed as public URLs.

## Authorisation model

- Parent-level owner/group administrator: company-wide internal oversight.
- Subsidiary administrator: only records for the subsidiary explicitly assigned through an active membership.
- Employee: only specifically authorised operational records; no automatic access to risk, control, HR-sensitive or board records.
- Stakeholder/public: no access to these internal registers.
- No role is inferred from profile metadata or user-editable JWT metadata.

RLS must enforce scope in the database. Hiding a tab or button is not an access-control mechanism.

## Workflow rules

1. Record a risk with evidence-backed description and inherent rating.
2. Link one or more controls to the risk.
3. Record control design and implementation status separately from test effectiveness.
4. Append a control assessment; do not edit historical test results.
5. Where the result is partially effective or ineffective, create a corrective action.
6. Assign only to an active, authorised membership within the same company and subsidiary scope.
7. Record action progress and completion evidence.
8. Require a different authorised person to verify evidence and close the action.
9. Retain the full event trail and show overdue, due-soon, unassigned and awaiting-verification queues.

## Safety and implementation gates

No production migration or write workflow is authorised by this design document.

Before implementation:
- Review the exact existing constraints, triggers, grants, indexes and policies.
- Design additive, non-destructive migrations.
- Keep RLS enabled and default-deny for exposed tables.
- Add explicit company and subsidiary scope checks to every policy.
- Use least-privilege grants and fixed search paths for any privileged database function.
- Preserve existing membership governance protections and audit history.
- Test owner, group-admin, subsidiary-admin, employee and anonymous access, including cross-subsidiary denial.
- Test that action submitters cannot verify their own closure.
- Run Supabase security and performance advisors.
- Keep `OGH_PRODUCTION_WORKFLOWS_ENABLED` false until each workflow has passed review and received separate approval.

## Current frontend enhancement

The CEO governance workspace now includes a read-only **Management follow-up queue** derived from recorded control assessments with outcomes `partially_effective` or `ineffective`. It displays assessment findings, due-date signals and a shortcut to the related control. It explicitly does not claim that a corrective action has been assigned, completed or verified.

The subsidiary structure description has also been corrected to refer to nine registered subsidiaries.

## Verification boundary

The frontend enhancement is isolated on its feature branch and must pass repository CI before merge. The live Supabase schema and production data have not been changed by this proposal.
