# OGH Governance & Operations — Data Model and Control Design

**Status:** Design proposal only — not an approved production schema  
**Application:** OGH Main  
**Supabase project:** Existing OGH production project  
**Database changes:** None made by this document  
**Production write workflows:** Remain disabled

## 1. Purpose and implementation boundary

This document defines the design gate for evolving the read-only Governance & Operations Control Centre into a controlled operating system.

It is not a migration and does not authorise table creation, grants, RLS changes, seed data, legal appointments, monetary approval limits, compliance conclusions or operational writes. Those require separate review and explicit approval.

The design must preserve the existing OGH company, subsidiary, membership, board, corporate roadmap, HR and audit structures. It must not create a parallel role system or treat a UI portal label as database authority.

## 2. Verified existing foundation

The current public schema contains 34 tables. Relevant existing structures include:

- `companies`, `subsidiaries`, `departments`, `profiles`, `memberships`
- `ogh_board_members`, `ogh_board_committees`, `ogh_board_committee_members`
- `ogh_board_meetings`, `ogh_board_resolutions`
- `ogh_corporate_phases`, `ogh_corporate_workstreams`, `ogh_corporate_milestones`, `ogh_corporate_evidence`
- `ogh_listing_requirements`, `ogh_listing_readiness_assessments`
- `audit_logs`, `ogh_company_governance_locks`

Read-only row counts at review time:

| Register | Rows |
|---|---:|
| Parent companies | 1 |
| Subsidiaries | 8 |
| Departments | 0 |
| Board members | 0 |
| Board committees | 0 |
| Board committee memberships | 0 |
| Board meetings | 0 |
| Board resolutions | 0 |
| Audit log events | 0 |
| Governance lock records | 1 |

The eight subsidiary codes are present and unique. These are database registry records only; they do not establish legal incorporation, licences, capitalisation or active operations.

Existing corporate milestones remain roadmap milestones, not board actions. Listing-readiness assessments remain listing-readiness records, not a consolidated statutory compliance register.

## 3. Proposed capability model

The following are candidate logical entities and names for design discussion. They are not existing tables and must not be created until the review gate is passed.

### A. Delegated authority and reserved matters

Candidate entities:
- `ogh_authority_frameworks`: versioned authority framework, company scope, effective period, approval reference and lifecycle state.
- `ogh_authority_rules`: decision category, scope (group or subsidiary), permitted role, monetary threshold/currency where applicable, conditions, exclusions and escalation path.
- `ogh_reserved_matters`: matters that remain reserved to a formally authorised board/shareholder body.

Controls:
- No monetary threshold or delegated role is to be assumed by software authors.
- Rules must be versioned; historical approvals must retain the rule version used at decision time.
- A draft framework has no authority until the required formal approval and effective date are recorded.
- Conflicting, expired or missing rules must fail closed and route for manual governance review.
- A CEO portal role alone must not silently imply authority to approve every category of transaction.

### B. Executive action register

Candidate entities:
- `ogh_executive_actions`: action title, originating decision/meeting/resolution, company and optional subsidiary scope, accountable owner, responsible assignee, priority, due date, status, completion statement and verification state.
- `ogh_executive_action_events`: append-only history of assignment, due-date changes, status transitions, comments, evidence references, verification and closure.

Controls:
- Each action should have one accountable owner; additional contributors may be recorded separately.
- Status transitions must be validated server-side.
- Reassignment, deadline changes, cancellation and closure must retain before/after history and actor identity.
- Completion evidence and independent verification must be distinguishable.
- An action linked to a board resolution must not alter the resolution itself.

### C. Group risk register

Candidate entities:
- `ogh_group_risks`: risk reference, description, category, affected entities, risk owner, cause, event, consequence, existing controls, treatment plan, target date and lifecycle state.
- `ogh_risk_reviews`: dated assessments, reviewer, inherent and residual likelihood/impact, control effectiveness, rationale and escalation decision.

Controls:
- OGH must approve the risk taxonomy, scoring scale, risk appetite, escalation thresholds and review frequency before implementation.
- Inherent and residual risk must be stored separately.
- A risk rating must be reproducible from the approved methodology version.
- Overdue reviews, accepted risks and treatment exceptions must be visible.
- No risk score or risk appetite threshold is to be invented by the application.

### D. Consolidated compliance obligations

Candidate entities:
- `ogh_compliance_obligations`: obligation title, source/authority, jurisdiction, legal entity scope, subsidiary applicability, citation/reference, effective dates, recurrence, accountable owner and evidence requirements.
- `ogh_compliance_assessments`: assessment period, status, assessment basis, reviewer, gap description, remediation action and evidence references.

Controls:
- Obligations must identify the legal entity to which they apply; a group-level record must not imply that every subsidiary has the same legal obligations.
- Source text, authority and last-verified date must be retained.
- Statuses such as compliant, partially compliant, non-compliant and not assessed need approved definitions.
- Only an authorised reviewer may verify an assessment.
- A recorded assessment is not a legal opinion or regulatory filing confirmation.

### E. Approval workflow and decision history

Candidate entities:
- `ogh_approval_requests`: requester, scope, requested action, amount/currency if relevant, applicable authority-rule version, supporting documents and current state.
- `ogh_approval_decisions`: approver, decision, timestamp, rationale, conditions and the authority basis used.

Controls:
- Enforce maker-checker separation where the approved policy requires it.
- The requester must not approve their own request when segregation is required.
- The server must re-check current membership, authority, scope, rule version and request state at decision time.
- Decisions must be transactional and idempotent; duplicate submissions must not create duplicate approvals.
- Rejections, withdrawals, expiry and escalation must be explicit states.

## 4. Audit and evidence requirements

The existing `audit_logs` table is currently read-only to authenticated clients: the direct INSERT policy and authenticated INSERT grant were removed in migration `20261209120033_ogh_audit_logs_client_insert_lockdown`. The SELECT policy remains. No trusted write pipeline has yet been implemented, so the table must not be described as an authoritative or complete audit mechanism for sensitive governance decisions.

Before high-trust write workflows are enabled:
1. Generate authoritative audit events inside trusted database transactions or an equivalently controlled server-side path.
2. Derive the actor from the authenticated session; do not trust a browser-supplied actor ID.
3. Record entity, action, timestamp, scope, request/correlation ID and relevant before/after values or hashes.
4. Prevent ordinary users and application roles from updating or deleting authoritative audit events.
5. Define retention, evidence storage, access review and export procedures.
6. Ensure a failed audit write causes the protected business transaction to fail rather than silently proceeding without an audit event.

The authenticated direct INSERT path is already disabled. See [OGH Security Hardening Review](OGH-SECURITY-HARDENING-REVIEW.md) for the verified grant/policy checks and remaining work.

Evidence files should use a private Storage bucket with scoped policies, metadata linking the evidence to its business record, and controlled retention. Public URLs must not be used for board papers, HR material, compliance evidence or sensitive approvals.

## 5. Security architecture

### Identity and scope
- Continue to use Supabase Auth identity and existing `memberships` as the source of company/subsidiary membership.
- Treat portal navigation as presentation only; it is not an authorisation boundary.
- Use server-side checks for every insert, update, approval, reassignment, verification and read of restricted records.
- Never use user-editable Auth user metadata for authorisation.
- Validate company/subsidiary relationships with foreign keys and, where necessary, composite constraints.

### RLS and grants
- Enable RLS on every table in exposed schemas.
- Grant only the SQL privileges required for the intended API operations; RLS does not replace table grants.
- Each UPDATE policy must have both `USING` and `WITH CHECK`.
- Test both allowed and denied cases using separate authenticated identities and unauthorised scopes.
- Do not introduce broad `TO authenticated` policies without a row-scope predicate.
- Keep internal helper functions in a non-exposed schema where practical. Where `SECURITY DEFINER` is necessary, use a fixed search path, minimal owner privileges, explicit execution grants and a documented reason.
- Do not revoke helper-function execution blindly: several existing public helper functions are referenced by current RLS policies, so changing them without a dependency migration could break access control.

### Transaction and state controls
- Sensitive workflows should use database transactions or narrowly scoped server-side functions.
- Validate current state before each transition; reject illegal transitions.
- Use optimistic concurrency/version checks where simultaneous edits are possible.
- Do not trust amounts, roles, approval states, actor IDs or company IDs supplied only by the browser.
- Preserve the current production safety flag until each workflow has passed its own test suite and review.

## 6. Security review findings requiring separate remediation decisions

The Supabase Security Advisor review reported:

1. Four RLS-enabled tables with no policies: `hr_employee_identity`, `hr_employee_private`, `hr_sensitive_access_grants` and `ogh_company_governance_locks`. Catalog inspection showed no grants to `anon` or `authenticated` on these four tables at review time; this reduces immediate Data API exposure but does not replace an explicit intended-access review.
2. Six public `SECURITY DEFINER` helper functions executable by `authenticated`: `can_access_unit`, `can_admin_user`, `can_manage_unit`, `has_company_access`, `is_group_admin` and `ogh_is_company_owner`. They are referenced by existing RLS policies. Their search paths are fixed to `pg_catalog`; any relocation or privilege change must migrate all dependent policies and be regression-tested.
3. Leaked-password protection is disabled in the current Supabase Auth configuration. This requires an administrator decision and Auth configuration change; it is not fixed by application code.

These are review findings, not proof of an exploitable vulnerability. Do not suppress the warnings or change permissions without verifying intended access and regression impact.

## 7. Required approval decisions before schema implementation

The company must determine and formally approve:
- Who may propose, review and approve each class of decision.
- Which matters are reserved to the board/shareholders.
- Monetary limits, currencies, entity scopes and escalation thresholds.
- Maker-checker requirements and permitted exceptions.
- Risk categories, scoring methodology, appetite and review cadence.
- Compliance obligation ownership, jurisdictions, source verification and evidence standards.
- Records retention, confidentiality classification and access review frequency.
- Which decisions require formal board resolution and how signed minutes/evidence are linked.

Until these decisions are documented, the application must not invent defaults.

## 8. Implementation sequence and release gates

1. **Security baseline:** resolve the intended access model for the four no-policy tables; review public helper RPC exposure and dependent RLS policies; review Auth leaked-password protection; preserve existing membership governance.
2. **Business rules:** obtain approval for authority, reserved matters, risk methodology, compliance ownership and action lifecycle.
3. **Schema design:** produce reviewed ERD and migration SQL with constraints, indexes, RLS, grants, audit triggers/functions and Storage policies.
4. **Negative testing:** prove unauthorised users cannot read or mutate records outside their scope; test self-approval prevention, role revocation, expired authority, cross-company IDs, replay and concurrency.
5. **Controlled migration:** apply one reviewed migration to the existing OGH Supabase project only after explicit approval; verify catalog, RLS, grants, advisor findings and test outcomes.
6. **Application integration:** add forms only after server-side enforcement is live; keep the production safety flag disabled until end-to-end tests pass.
7. **Operational acceptance:** test CEO and non-CEO accounts on mobile and desktop; verify audit history, evidence access, empty states, error handling and recovery.

## 9. Current release boundary

The deployed Governance & Operations Control Centre remains a read-only register view. It does not create or approve board appointments, resolutions, executive actions, risk assessments, compliance assessments or delegated authority. No governance schema, role, Auth setting, Storage object or production business record was changed during this design review. The separate audit-log lockdown migration is documented in [OGH Security Hardening Review](OGH-SECURITY-HARDENING-REVIEW.md).
