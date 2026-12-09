# OGH Security Hardening Review

**Review date:** 2026-12-09  
**Environment:** Existing OGH Supabase production project  
**Codebase:** OGH Main  
**Scope:** RLS, helper-function exposure, audit-log integrity and Auth password protection

## Executive result

One narrowly scoped database hardening change has been applied and verified:

- Authenticated clients can no longer insert directly into `public.audit_logs`.
- The audit-log SELECT policy and SELECT grant remain intact.
- Six `SECURITY DEFINER` authorization helpers have been moved into the unexposed `ogh_private` schema for RLS use, and their old public function EXECUTE grants have been revoked from client roles.
- Authenticated UPDATE and DELETE remain unavailable.
- No existing audit events were changed or deleted.
- No membership, HR, board, subsidiary, or other business data was modified.

The other findings require a dependency-aware migration or a project-level Auth setting. They were not changed blindly.

## 1. Audit-log client-write lockdown — applied

Migration: `20261209120033_ogh_audit_logs_client_insert_lockdown`

Actions:
- Dropped the `audit_logs_insert` RLS policy.
- Revoked table-level INSERT from `authenticated`.
- Preserved the existing authenticated SELECT grant and SELECT policy.

Post-migration verification:

| Check | Result |
|---|---|
| Authenticated SELECT privilege | Yes |
| Authenticated INSERT privilege | No |
| Authenticated UPDATE privilege | No |
| Authenticated DELETE privilege | No |
| SELECT policies | 1 |
| INSERT policies | 0 |
| Existing audit events | 0 |

The current OGH frontend reads `audit_logs`; it contains no direct audit-log insert operation. No existing SQL function or trigger was found writing to this table during the review.

**Important:** this is an audit-log read-only lockdown, not a completed authoritative audit pipeline. Before governance write workflows are enabled, OGH must implement trusted server/database-side audit event generation inside the same transaction as each protected operation. Events must derive the actor from the authenticated context, capture relevant before/after state, and be protected against client update/delete.

## 2. Six SECURITY DEFINER helpers — internalised and verified

Migration: `20261209121418_ogh_internalize_security_helper_functions`

The six helper functions now exist in `ogh_private` with their original SQL logic, argument types, `STABLE` volatility, `SECURITY DEFINER` mode and fixed `search_path = pg_catalog`:

- `ogh_private.can_access_unit(uuid)`
- `ogh_private.can_admin_user(uuid)`
- `ogh_private.can_manage_unit(uuid)`
- `ogh_private.has_company_access(uuid)`
- `ogh_private.is_group_admin(uuid)`
- `ogh_private.ogh_is_company_owner(uuid)`

The Supabase Data API exposed-schema setting was checked in the Dashboard. `public` and `graphql_public` are exposed; `ogh_private` is not exposed. This setting was not changed.

The live catalog contained **40 RLS policy definitions** whose expressions referenced one or more of the six helpers. All 40 were recreated transactionally with the same policy names, target tables, command, role, permissive mode, and USING / WITH CHECK expressions, changing only the helper function schema qualification to `ogh_private`. The earlier review's estimate of 52 was superseded by this live catalog count. The database has 54 public-schema policies in total.

Client privilege verification:

| Check | Result |
|---|---|
| `ogh_private` schema USAGE for authenticated | Yes |
| `ogh_private` schema USAGE for anon | No |
| Authenticated EXECUTE on all six private helpers | Yes |
| Anon EXECUTE on private helpers | No |
| Authenticated EXECUTE on old public helpers | No |
| Anon EXECUTE on old public helpers | No |
| RLS policies using private helpers | 40 |
| Remaining RLS policies referencing the old unqualified/public helper names | 0 |
| Private helper function count | 6 |

The old public function objects were retained, but their EXECUTE privileges were revoked from `PUBLIC`, `anon` and `authenticated`. This is intentional: the existing membership-governance trigger functions are still SECURITY DEFINER functions owned by `postgres` and call `public.ogh_is_company_owner`; their definitions and triggers were not modified. The postgres owner retains the ability to execute its own function. The three membership guard trigger functions and four non-internal membership triggers remain present.

### Post-migration role and governance regression tests

Read-only membership inventory at test time found exactly **one active membership**: one parent-level `owner`. The database contained one company, eight subsidiaries and zero departments. No employee, subsidiary-administrator, group-administrator or second-company membership existed to use as a genuine role fixture.

Tests executed using transaction-scoped JWT claims and rolled-back operations:

| Test | Result |
|---|---|
| Existing owner authenticated context resolves | PASS |
| Owner sees the one company, eight subsidiaries and own membership under RLS | PASS |
| Owner can access all eight existing subsidiary units | PASS |
| Owner can manage all eight existing subsidiary units | PASS |
| Owner helper checks for a nonexistent company | Denied as expected |
| Owner helper checks for a nonexistent subsidiary UUID | Denied as expected |
| Owner cannot administer an unassigned user | Denied as expected |
| Unassigned authenticated identity sees zero companies, subsidiaries, memberships or departments | PASS |
| Unassigned identity receives false from company access, group-admin, owner and user-admin helpers | PASS |
| Delete last active parent-level owner | Blocked by expected trigger exception |
| Suspend last active parent-level owner | Blocked by expected trigger exception |
| Change last active parent-level owner role | Blocked by expected trigger exception |
| Reassign membership identity through UPDATE | Blocked by expected trigger exception |
| Unauthorised identity appoints a group administrator | Blocked by expected trigger exception |

The trigger tests ran inside a transaction and were rolled back. A post-test inventory confirmed the original single membership and active owner remained, no test-user membership was persisted, and the eight subsidiary records were unchanged.

The OGH frontend `index.html` was searched for direct RPC calls or references to these six helpers; none were found. The frontend continues to access tables under RLS rather than calling these helpers directly.

**Test boundary:** owner and unassigned-identity behavior, existing subsidiary scope, nonexistent-company/unit denial and membership guard trigger protections have been tested. A genuine two-company isolation test and employee/subsidiary-administrator role tests cannot be run until legitimate test memberships/accounts exist. No test users, memberships, companies, subsidiaries, departments or business records were created.

## 3. Four RLS-enabled tables with no policies — intentionally fail-closed


The Security Advisor reports no policies on:

- `public.hr_employee_identity`
- `public.hr_employee_private`
- `public.hr_sensitive_access_grants`
- `public.ogh_company_governance_locks`

Catalog inspection showed that these tables have no grants to `anon` or `authenticated`; the ACLs show only the database owner. RLS is enabled.

This is not currently an exposed-table finding for those client roles. Do not add permissive policies merely to clear the informational warning. Any future access must be explicitly designed, granted and tested for a specific service-side or role-based use case.

## 4. Auth leaked-password protection — dashboard action pending

The Auth Security Advisor reports leaked-password protection disabled.

Supabase documentation states that leaked-password protection checks candidate passwords against the HaveIBeenPwned.org Pwned Passwords API and is available on the Pro plan and above.

Dashboard action:
1. Open the OGH Supabase project.
2. Go to **Authentication → Providers → Email / Password security** (the exact label may vary).
3. Enable leaked-password protection if the project plan exposes the setting.
4. Keep email sign-in and existing confirmation/reset flows intact.
5. Test new signup, password change and password reset using a known strong password; do not test using an actual compromised password.
6. If the setting is unavailable on the current plan, do not upgrade or incur cost without an explicit decision. Record the limitation and retain strong minimum-length/password-strength requirements available on the current plan.

Documentation: https://supabase.com/docs/guides/auth/password-security

## 5. Remaining security release gates

Before activating any governance writes:

- Create approved non-production test identities/memberships for employee and subsidiary-administrator regression tests, then test genuine two-company isolation. The current database has only one active owner membership and one company, so those role and second-company cases remain untestable without fixtures.
- Implement trusted, append-only audit event generation.
- Review private HR table access, Storage evidence access and role assignment.
- Confirm Auth password controls.
- Re-run Supabase Security Advisor and inspect every remaining warning.
- Run authenticated tests with CEO, subsidiary administrator, employee and unauthorised accounts.
- Keep `OGH_PRODUCTION_WORKFLOWS_ENABLED = false` until all tests pass.

## 6. Explicit non-changes

This hardening step did not:
- Change membership rows or membership governance triggers.
- Change the business logic of any existing RLS policy; 40 policies were recreated only to change helper schema qualification.
- Grant access to the four no-policy tables.
- Change the authorization logic of the six SECURITY DEFINER helper functions; their logic was copied unchanged into `ogh_private`.
- Change Supabase Auth settings or upgrade the project plan.
- Add governance records or enable governance write operations.
- Change the OGH application UI.

The OGH audit register currently has zero events. The interface must continue to describe it as empty; it must not imply that a complete authoritative audit trail is already operating.

## 5. Investor-application RLS performance optimisation — applied and verified

Migrations applied to the existing OGH Supabase project:

- `optimize_investor_application_rls_auth_uid`
- `optimize_investor_application_insert_jwt`
- `optimize_investor_application_insert_jwt_initplan`

The SELECT and INSERT policies on `public.investor_applications` now wrap stable Auth context lookups in scalar SELECT expressions so PostgreSQL can evaluate them as initplans rather than repeatedly per row:

- `auth.uid()` is referenced as `(SELECT auth.uid())`.
- The INSERT policy's email comparison uses `(SELECT auth.jwt()) ->> 'email'`.
- Existing company restriction, applicant identity/email match, pending-only insert state, and review-field restrictions were preserved.
- The SELECT policy's group-admin branch remains `ogh_private.is_group_admin(company_id)`.
- The UPDATE policy was not changed.

Post-change Supabase Advisor verification:

| Check | Result |
|---|---|
| Investor application SELECT policy initplan warning | Cleared |
| Investor application INSERT policy initplan warning | Cleared |
| Remaining warning-level findings | 1 |
| Remaining finding | Auth leaked-password protection disabled |
| Security, performance and health checks | Complete |

No investor applications or other business records were inserted, updated or deleted by these migrations. The policy definitions were re-read from `pg_policies` after deployment. The remaining leaked-password protection item is a project Auth Dashboard setting and was not changed through SQL.
