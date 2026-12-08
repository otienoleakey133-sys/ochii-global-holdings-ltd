# OGH Four-Portal Security Specification

**Status:** Design review only — not a migration or deployment  
**Date:** 2026-12-07  
**Repository:** `otienoleakey133-sys/ogh-preview`  
**Target:** Preview branch `codex/ogh-preview-portal-foundation`  
**Database:** Existing OGH Supabase project (shared by Preview and Main)

## 1. Non-negotiable safety constraints

- Do not create another Supabase project, upgrade a plan, or introduce paid services.
- Do not apply SQL, change RLS policies, alter grants, insert/update/delete rows, or deploy database functions as part of this design document.
- Preview and Main share the same database. A Preview database write is a live database write.
- Keep PR #9 in draft. Do not merge until the security design is approved, implementation is reviewed, and tests pass.
- A portal selection, URL, local-storage value, client-side role, profile field, or user-editable JWT metadata must never grant privileges.
- Never use `raw_user_meta_data` / `user_metadata` for authorization. Any trusted app metadata must be assigned and controlled server-side and still be checked against current database state where revocation matters.
- Never expose a Supabase service-role or secret key in browser code.

## 2. Findings from read-only inspection

The current database has RLS enabled on the inspected OGH tables. RLS is not forced on those tables; this is not by itself a Data API bypass, but table-owner and privileged execution paths must be considered.

### Confirmed policy concerns

1. `public.has_company_access(company_id)` returns true for any active membership in the company. `companies_read`, `subsidiaries_read`, and parent-level `departments_read` / `projects_read` rely on this helper. A `viewer` membership therefore does not provide stakeholder-specific isolation.
2. `public.can_access_unit(subsidiary_id)` accepts an active membership assigned to that subsidiary without checking its role. Its use in policies must be narrowed or replaced with role- and purpose-specific checks.
3. `public.ogh_is_company_owner(company_id)` correctly checks for the current user having an active `owner` membership with `subsidiary_id IS NULL`. Preserve this as the CEO eligibility foundation.
4. The current role vocabulary includes `owner`, `group_admin`, `subsidiary_admin`, `manager`, `staff`, and `viewer`; it has no dedicated public or stakeholder role.
5. Existing investor-application policies let a signed-in applicant create a pending application and read their own application; group admins review applications. This is an application workflow, not by itself an entitlement to stakeholder data.
6. HR uses dedicated `ogh_private.hr_can_access_scope` and `hr_can_access_employee` checks. HR role assignments are scoped by company/subsidiary/department and time-bounded. The employee helper allows a linked employee to read their own HR record. Preserve this separation and test it.
7. `hr_employee_identity`, `hr_employee_private`, and `hr_sensitive_access_grants` have RLS enabled but no policies in the inspected schema, and no authenticated table grants appeared for them in the grant listing. Keep them unavailable through the browser Data API; do not add broad employee access.
8. `SECURITY DEFINER` helper functions are callable by authenticated users. Their bodies and grants must be reviewed as privileged API surfaces. The inspected functions use a fixed `pg_catalog` search path and check `auth.uid()`; preserve strict checks and avoid adding unnecessary definer functions.
9. No public views were returned by the inspected `pg_views` query. Public content therefore needs an intentionally designed publication surface rather than exposing existing internal tables.

## 3. Target portal permission matrix

| Capability / data | Public | Stakeholder | Employee | CEO owner |
|---|---|---|---|---|
| Published company profile and approved public metrics | Read | Read | Read | Read/manage |
| Internal companies/subsidiaries registry | No direct table access | No direct table access | Only scoped fields if job requires | Group-wide |
| Investment opportunities explicitly published to stakeholders | No, unless separately marked public | Read approved opportunities | No by default | Group-wide |
| Investor application | Submit own; read own status | Read own; approved stakeholder data only | No by default | Review/manage |
| Departments and internal projects | No | No | Assigned subsidiary/department only, minimum required fields | Group-wide |
| HR employee directory | No | No | Own record and explicitly authorised operational scope | Group-wide |
| Private HR/contact/identity/payroll data | No | No | Own data only if a specific lawful self-service need is implemented; otherwise no direct access | Restricted owner/authorised HR role only |
| HR role assignment and sensitive access grants | No | No | No | Owner/group HR governance only |
| Audit logs | No | No | Only specific HR audit scope when assigned | Group-wide |
| Membership administration | No | No | No | Owner-controlled; delegated administration remains limited |
| Create/edit corporate records | No | No | Only authorised scoped workflows | Yes, subject to audit |
| CEO controls and group-wide settings | No | No | No | Exclusive parent-level owner |

**Default deny:** If a data category is not explicitly listed as allowed for a portal, it is denied.

## 4. Identity and eligibility rules

### Public
- Public registration is the only self-service registration path.
- A confirmed authenticated identity creates a public account only.
- Public identity never creates a company membership, stakeholder approval, employee record, or CEO entitlement.
- Public account must land on a separate published-information experience, not the Executive Command Centre.

### Stakeholder
- A user submits an investor/stakeholder application.
- Application status starts as `pending`; applicant can read only their own application.
- A trusted reviewer approves or rejects the application.
- Approval must create or activate a distinct stakeholder entitlement through a controlled server-side action, with explicit scope and revocation/expiry fields.
- Do not use `viewer` as a blanket stakeholder permission. Existing `viewer` memberships must not automatically gain access to stakeholder materials.
- Stakeholder access is limited to explicitly approved opportunities, reports, and documents. It does not include internal HR, department, project, membership, or audit data.

### Employee
- Employee accounts are invitation/HR-provisioned, not public self-registration with a role switch.
- Link the authenticated user to a verified HR employee record using a server-controlled process and matching official work email.
- Employee data access is based on the employee's active link plus subsidiary/department scope and HR role assignments.
- An employee may read their own permitted record; management/HR access is separate and scoped.
- Staff/manager membership alone must not grant unrestricted HR access or access to other subsidiaries.

### CEO
- CEO access requires a confirmed authenticated user and an active `owner` membership for the OGH parent company with `subsidiary_id IS NULL`.
- No public registration, stakeholder approval, employee role, `viewer`, `manager`, `group_admin`, or client-side flag can grant CEO access.
- Owner assignment, transfer, and revocation must be owner-controlled, audited, and tested for privilege escalation.
- Keep the CEO account exclusive to the designated parent-level owner.

## 5. Data publication architecture

Do not expose internal corporate tables as a shortcut for public or stakeholder dashboards.

Preferred design:
- Create a narrowly scoped publication layer only after approval. It should contain only deliberately published fields and records, not raw internal rows.
- Separate public-published content from stakeholder-approved content.
- Every published record should have an explicit publication state, audience, publisher/approver, timestamps, and (where appropriate) expiry/revocation.
- Public content is readable by `anon` only through the designated public surface.
- Stakeholder content is readable only by authenticated users with a current approved stakeholder entitlement and matching audience/scope.
- Use views only after reviewing PostgreSQL view security. Prefer `security_invoker = true` where supported, and still enforce source-table permissions/RLS. Do not assume a view automatically respects underlying RLS.
- Grant only the required SELECT privileges on the publication surface. Do not grant broad SELECT on internal tables to make a dashboard work.

## 6. Database policy design requirements

- Use explicit policy roles such as `TO anon` and `TO authenticated`; role targeting alone is not authorization.
- Authorization predicates must check `auth.uid()`, active status, role, scope, and relevant expiry/revocation.
- Separate helper predicates by purpose: owner, group administration, subsidiary membership, employee self-access, HR scope, stakeholder approval, and public publication.
- Do not reuse a generic `has_company_access()` predicate for public/stakeholder access.
- For updates, require both `USING` and `WITH CHECK` so a user cannot move a row into another company/subsidiary/department or change its ownership.
- Review every policy for permissive-policy OR behavior; an additional restrictive policy does not cancel an overly broad permissive policy.
- Review table grants separately from RLS. RLS controls rows; grants control whether the API role can reach the table at all.
- Review views, RPC functions, triggers, Storage buckets, Realtime publication membership, and any Edge Functions as separate access surfaces.
- Avoid new `SECURITY DEFINER` functions unless necessary. If needed, keep them out of exposed schemas where possible, pin a safe search path, validate the caller inside the function, and grant EXECUTE only to intended roles.
- Do not authorize using user-editable metadata or client-supplied portal type.

## 7. Implementation sequence (not yet authorised)

1. Inventory every public-schema table, policy, grant, view, RPC, trigger, and Storage bucket used by the OGH Preview.
2. Map each existing UI query/action to the exact minimum permission it requires.
3. Replace broad shared helper usage with purpose-specific authorization predicates in a reviewed migration.
4. Design separate public and stakeholder publication surfaces and approval workflow.
5. Confirm employee invitation/linking and HR scope rules, including termination/revocation behaviour.
6. Confirm CEO owner lifecycle and protect owner membership from delegated role escalation.
7. Add automated SQL/RLS tests for each portal and each sensitive table.
8. Review Supabase security advisors and function grants; inspect logs for policy failures.
9. Only after the database changes are separately approved and deployed, update the Preview UI to consume the permitted data surfaces.
10. Keep PR #9 draft until manual mobile tests confirm each portal's positive and negative cases.

## 8. Required negative tests

- Anonymous user cannot query any internal company, subsidiary, membership, employee, project, department, audit, or investor-application rows.
- Public account cannot access Executive Command Centre routes or internal tables by changing the URL, browser storage, or request payload.
- Pending/rejected stakeholder cannot read stakeholder material.
- Approved stakeholder cannot read another stakeholder's application, employee/HR data, internal departments/projects, memberships, or audit logs.
- Employee A cannot read Employee B's private record unless a separately approved HR role and scope explicitly permit it.
- Employee assigned to Subsidiary A cannot query Subsidiary B records.
- Expired/revoked membership, stakeholder approval, or HR role assignment stops granting access.
- A staff/manager membership cannot assign itself HR privileges or change its own subsidiary/department scope.
- A group admin cannot create, modify, or remove the CEO owner membership or grant themselves owner.
- Only the active parent-level owner passes the CEO predicate.
- Client-side manipulation of portal selection, profile fields, user metadata, or request parameters never changes database authorisation.
- No sensitive HR identity/private row is reachable through direct REST calls, views, RPCs, Storage, or Realtime.

## 9. Release gate

This specification does not certify the current database as secure for public release. The current broad company-access and subsidiary-access helpers are blockers for stakeholder isolation. The four-portal UI remains a draft until the database policy design is implemented in a separately approved change and all tests pass.

**No database changes have been made as part of this document.**


## 10. Current Preview implementation status (2026-12-08)

This section records the current feature-branch behaviour and supersedes any earlier implementation-sequence wording above that describes the portal UI as not yet separated:

- Public: after confirmed identity and matching profile email, activation stops with an unpublished-public-portal message. It does not open the internal dashboard or query internal company records.
- Stakeholder: activation stops with a temporary-unavailable message before membership lookup. It does not treat a legacy `viewer` membership as stakeholder approval and does not invoke internal dashboard loaders.
- Employee: requires active `staff` or `manager` membership(s) resolving to exactly one distinct non-null subsidiary scope. The Preview UI filters corporate registry, departments and projects to that subsidiary; employee navigation is allow-listed; audit and HR-directory loaders are not invoked. Employee self-service remains unpublished.
- CEO: requires the confirmed identity/profile match and an active parent-level `owner` membership with null subsidiary scope. The CEO UI invokes the group-wide registry, department, project, audit and HR loaders.
- Sign-out clears the selected portal, active membership and session context.
- These are client-side gates and query/navigation controls only. Existing database RLS and grants are unchanged and remain the authority for direct API access. No server-enforced portal isolation is certified by this UI work.
- The only currently available authorised test identity is the parent-level CEO owner. Public, Stakeholder and Employee positive/negative identity tests are blocked until already-authorised test identities are available; do not create or promote accounts to fill the gap.

The remaining implementation work is to design and separately approve server-side RLS/grant hardening, public and stakeholder publication surfaces, and direct-API positive/negative tests. No SQL or database change is authorised by this status note. PR #9 remains draft and undeployed.
