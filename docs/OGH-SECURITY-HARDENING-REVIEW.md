# OGH Security Hardening Review

**Review date:** 2026-12-09  
**Environment:** Existing OGH Supabase production project  
**Codebase:** OGH Main  
**Scope:** RLS, helper-function exposure, audit-log integrity and Auth password protection

## Executive result

One narrowly scoped database hardening change has been applied and verified:

- Authenticated clients can no longer insert directly into `public.audit_logs`.
- The audit-log SELECT policy and SELECT grant remain intact.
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

## 2. Six public SECURITY DEFINER helpers — pending controlled migration

Supabase Security Advisor reports six public functions callable by `authenticated` through RPC:

- `public.can_access_unit(uuid)`
- `public.can_admin_user(uuid)`
- `public.can_manage_unit(uuid)`
- `public.has_company_access(uuid)`
- `public.is_group_admin(uuid)`
- `public.ogh_is_company_owner(uuid)`

All six currently have a fixed `search_path = pg_catalog` and are owned by `postgres`. Their definitions perform membership-scoped boolean checks using `auth.uid()`; they do not accept an arbitrary actor identity.

These functions are referenced by 52 existing RLS policy definitions across company, subsidiary, department, project, profile, HR, investor, board, capital and membership tables. In particular, `is_group_admin` is referenced by 36 policies and `ogh_is_company_owner` is referenced by three membership policies.

Blindly revoking EXECUTE or switching these functions to SECURITY INVOKER would break current RLS checks. The intended remediation is to move these helpers behind the non-public API boundary, update all dependent policies to use the internal helpers, and only then revoke execution on the public RPC functions.

The existing `ogh_private` schema is already used by HR access-control functions and grants schema USAGE to `authenticated`. Before migrating the six helpers, verify in Supabase Dashboard > Project Settings > API which schemas are exposed through the Data API. The internal schema must not be exposed as a REST/RPC schema. If it is exposed, remove it from the exposed schema list only after checking every current client dependency.

After migration, verify:
1. All 52 dependent policy definitions reference the internal helpers.
2. The six old public RPC functions are not executable by `anon` or `authenticated`.
3. Authenticated OGH users can still read/write only within their permitted company/subsidiary scope.
4. Membership revocation, parent-level owner and group-admin protection still work.
5. Cross-company and cross-subsidiary access is denied.
6. HR private access and reporting-line rules still work.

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

- Complete the helper-function internalisation and negative RLS tests.
- Confirm the API exposed-schema list.
- Implement trusted, append-only audit event generation.
- Review private HR table access, Storage evidence access and role assignment.
- Confirm Auth password controls.
- Re-run Supabase Security Advisor and inspect every remaining warning.
- Run authenticated tests with CEO, subsidiary administrator, employee and unauthorised accounts.
- Keep `OGH_PRODUCTION_WORKFLOWS_ENABLED = false` until all tests pass.

## 6. Explicit non-changes

This hardening step did not:
- Change membership rows or membership governance triggers.
- Change any existing RLS policy except removing direct INSERT on `audit_logs`.
- Grant access to the four no-policy tables.
- Change the six SECURITY DEFINER helper functions.
- Change Supabase Auth settings or upgrade the project plan.
- Add governance records or enable governance write operations.
- Change the OGH application UI.

The OGH audit register currently has zero events. The interface must continue to describe it as empty; it must not imply that a complete authoritative audit trail is already operating.
