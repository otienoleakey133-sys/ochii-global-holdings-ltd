# OGH Preview — Portal Query and Action Permission Map

**Status:** Read-only implementation inventory and security review.  
**Branch:** `codex/ogh-preview-portal-foundation`  
**Scope:** Current `index.html` on this branch and the existing shared OGH Supabase policies/grants inspected read-only.  
**Database changes:** None. No SQL was executed except read-only catalog SELECTs.  
**Release status:** Not a release approval. PR #9 remains draft.

## 1. Executive findings

The four portal cards now lead into separate client-side access paths for CEO and Employee. The initial implementation shared all internal loaders, but the Preview feature branch has since been updated: CEO retains group-wide loaders; Employee is restricted in the UI to one assigned subsidiary; Public and Stakeholder stop before internal dashboard loading. This is still client-side separation only, not server-enforced isolation. The live database policies remain unchanged.

This creates five material blockers:

1. **Stakeholder is blocked in the Preview UI, but database audit access remains unresolved.** The updated client gate now stops Stakeholder before membership lookup and before internal dashboard loaders. However, the existing `audit_logs_read` policy still allows `can_access_unit(subsidiary_id)`, and that helper does not distinguish viewer from internal roles. A viewer with subsidiary scope may therefore still read subsidiary audit rows directly through the API until RLS is hardened.
2. **Employee registry now has a scoped Preview loader.** The employee path requires exactly one distinct active subsidiary scope, filters the registry to that subsidiary, and validates one active approved record. Department and project loaders also filter by the assigned subsidiary. This avoids the CEO all-eight registry requirement. The query filters are client-side and still require matching RLS policies.
3. **The subsidiary workspace now shows only the signed-in employee's appointment.** Its membership query is filtered to the current user, and the UI no longer implies that a workforce directory is available to ordinary employees. Profile and membership RLS still prevent assumptions about colleague visibility.
4. **HR is not a generic employee dashboard.** The Employee portal no longer invokes the HR directory loader and its HR view is excluded from Employee navigation. The employee self-service area remains unpublished. HR queries are protected by employee-specific and HR-role scope helpers; a `staff` or `manager` membership alone does not establish HR directory, history, reporting, location, or role-assignment access.
5. **The Preview write lock is a front-end guard, not a database-wide read-only switch.** It blocks the four Preview form handlers (employee, work location, department, project creation). Existing authenticated table grants and RLS policies still determine whether direct API requests or other clients can write. Do not describe the shared Supabase database as globally read-only.

**Recommendation:** Do not convert the Stage 1 SQL proposal into an executable migration yet. First separate portal bootstraps and view visibility in the UI, decide the exact employee and HR scopes, and prepare RLS tests for every allow/deny case. In particular, fix stakeholder audit access before any stakeholder account is enabled.

## 2. Portal bootstrap and common routing

| Code location | Query / action | Current database control | Portal impact / required treatment |
|---|---|---|---|
| `index.html:3514` | `profiles` SELECT `id,full_name,email,job_title` for `auth.uid()` | `profiles_read`: own row or `can_admin_user(id)`; authenticated SELECT grant | Appropriate as a self-profile bootstrap. Keep the ID equality. Never use a profile field or selected portal as an authority claim. |
| `index.html:3522` | `memberships` SELECT active memberships for current user and OGH company; CEO filters owner + null subsidiary; Employee filters staff/manager + non-null subsidiary; Stakeholder filters viewer | `memberships_read`: own membership row or `is_group_admin(company_id)`; authenticated SELECT grant | The query checks a single matching row, but it does not prove the complete entitlement model. Stakeholder must not be inferred from generic viewer membership; require a dedicated approved stakeholder entitlement. Employee membership must have explicit subsidiary and department scope. CEO remains active parent-level owner only. |
| `index.html:2853-2865` | `showDashboard()` | No database check; client UI | Generic dashboard shell; its default welcome copy says “Verified OGH owner” before later replacement. Make portal role explicit and never let this function imply authorisation. |
| `index.html:2888-2925` | `openDashboardView()` accepts Home, Businesses, Subsidiary Dashboard, Structure, Departments, Projects, HR, Reports, Audit, More | No per-portal route policy | All views are navigable after dashboard activation. Add a portal-specific allow-list and server-backed data policy; hiding a tab is UX only. |
| `index.html:2737-2778` | Shared eight-item navigation | No per-portal restriction | CEO, Employee, and Stakeholder receive the same nav. Public does not reach it. Replace with role-specific navigation after permission design. |

The selected portal and active role are held in browser JavaScript state. They are routing hints, not trusted claims. A caller can alter browser code or issue REST requests directly; database policies must independently enforce every data boundary.

## 3. Read-query inventory

The existing policy expressions below were read from `pg_policies` in the current OGH database. Grants were also inspected: the listed internal tables have authenticated SELECT grants and rely on RLS for row filtering; no anon grants were returned for these tables in the inspected grant list.

| Code location | Table(s) and selected data | Current RLS boundary | Stage 1 proposal compatibility / action |
|---|---|---|---|
| `2951-2953` | `departments` (id, name, description, status), `projects` (id, project_name, description, status, dates), `memberships` (active member IDs/roles/status) for one subsidiary | Departments/projects use `can_access_unit` for subsidiary rows; membership SELECT is own row or group admin | Departments/projects become scoped to the matching subsidiary under Stage 1. Membership list still does not become a team directory for ordinary staff. Treat workforce counts as “visible membership records”, not headcount. |
| `2959` | `profiles` (id, full_name, job_title) for all returned membership user IDs | `profiles_read`: own profile or `can_admin_user(id)` | Other employee names may not be returned. Do not work around this by broadening profile access. Use a separately approved, minimal directory projection if a team directory is required. |
| `3036` | `companies` (id, legal_name, status) | `companies_read = has_company_access(id)`; currently any active membership including viewer | Stage 1 excludes viewer. CEO/internal users remain eligible by the proposed internal helper. |
| `3041` | `subsidiaries` (id, code, name, description, status), then validates exactly eight | `subsidiaries_read = has_company_access(company_id)`; currently any active membership including viewer | Stage 1 limits subsidiary rows to the caller's matching subsidiary unless parent owner/group admin. This deliberately breaks the all-eight invariant for Employee and makes the current loader fail. Split CEO group registry from Employee assigned-unit registry before adopting Stage 1. |
| `3119-3144` | `departments` (id, subsidiary_id, name, description, department_head, status); joins `subsidiaries` and department-head `profiles` | Current department SELECT: parent rows via `has_company_access`, subsidiary rows via `can_access_unit`. Profiles are own or `can_admin_user`. | Stage 1 scopes employee departments to assigned unit and parent departments to parent owner/group admin. Employee department-head profile lookups may be empty. Render “not visible” rather than widening profiles. |
| `3571-3597` | `projects` (id, subsidiary_id, department_id, name, description, status, dates, creator); joins `subsidiaries`, `departments`, creator `profiles` | Current project SELECT: parent rows via `has_company_access`, subsidiary rows via `can_access_unit`; joins are separately filtered by each table's RLS | Stage 1 scopes employees to assigned subsidiary and excludes viewer. Creator profiles may not be visible to ordinary staff. Do not expect project joins to return every label/name. |
| `3657-3659` | `hr_employees` (employee identity/work details), `subsidiaries`, `departments` | `hr_employees_read`: `is_group_admin(company_id)` or `hr_can_access_employee(id,'read')`; helper enforces self/reporting/HR scope. Subsidiaries/departments use their own policies. | Only CEO/Employee currently call this loader. Staff/manager membership alone is not HR authority. Employee should see own permitted record unless separately assigned an HR/manager scope; HR directory requires explicit role/scope. |
| `3739` | `hr_employment_history` (employment events, previous/new values, notes) | `hr_can_access_employee(employee_id,'read')` | Sensitive employment history; only self or properly authorised HR/reporting scope. Do not expose to all employees or stakeholders. |
| `3751` | `hr_reporting_lines` (employee/manager relationships) | Either employee or manager must pass `hr_can_access_employee(...,'read')` | Keep scope-specific. Do not show group-wide reporting structure merely because user has a staff/manager membership. |
| `3768` | `hr_work_locations` (location, city/region/country, time zone) | `hr_can_access_scope(company, subsidiary, null, 'read')` | Employee sees only approved HR scope; parent HR/owner access depends on helper. Do not equate ordinary employee access with location registry access. |
| `3810` | `hr_employee_work_location_assignments` (employee, location, effective dates, notes) | `hr_can_access_employee(employee_id,'read')` | Scope by employee/HR assignment; no general employee or stakeholder access. |
| `3843` | `hr_role_assignments` (role key, subsidiary/department scope, start/expiry/revocation) | Own assignment or `is_group_admin(company_id)` | This is authorization metadata. Show only the caller's own assignments or designated group admins. Never use a client-side copy of this list as the authorization source. |
| `3967-3985` | `audit_logs` (actor, action, entity, subsidiary, timestamp); joins actor `profiles` and `subsidiaries` | `audit_logs_read = is_group_admin(company_id) OR (subsidiary_id IS NOT NULL AND can_access_unit(subsidiary_id))` | **Critical stakeholder blocker:** `can_access_unit` accepts a matching subsidiary membership without role-specific distinction. A viewer with subsidiary scope may read audit rows. Stage 1 does not replace this policy. Restrict audit access to parent owner/group admin and explicitly assigned audit/HR roles with scope; test viewer denial. |
| `index.html` investment tabs | No database query; static “coming later” copy and disabled Buy/Sell buttons | No investor entitlement query in this page | The UI does not yet submit or read `investor_applications`, investment opportunities, holdings, or investor reports. Do not treat the Stakeholder portal as implemented. |

### Tables not queried by the current page

- `investor_applications`: no query or insert found in `index.html`. Existing database policy allows an authenticated applicant to insert a pending application for their own user/email and read only their own application; group admins can review. This is an application workflow, not an approved stakeholder entitlement.
- Sensitive HR tables `hr_employee_identity`, `hr_employee_private`, and `hr_sensitive_access_grants`: no frontend query found. Prior inspection found RLS enabled and no authenticated table grants/policies; preserve this deny-by-default posture.
- No `.rpc()` calls, views, or Storage calls were found in the current `index.html` query inventory.
- Reports navigation currently has no dedicated table query in this page; the tab must not imply that a report data source or stakeholder publication surface exists.

## 4. Write-action inventory

All four current Preview form handlers check `PREVIEW_DATABASE_WRITES_ENABLED === false` and return before issuing their Supabase mutation. This is appropriate for protecting the shared Preview/Main database from accidental writes.

| Code location | Mutation | Current RLS condition / grant | Preview state |
|---|---|---|---|
| `3886-3899` | INSERT `hr_work_locations` | Authenticated INSERT grant; `hr_work_locations_insert` requires caller-created_by match and `hr_can_access_scope(...,'write')` | Blocked by Preview UI safety flag. |
| `3937` | INSERT `hr_employees` | Authenticated SELECT grant exists; inspected INSERT policy requires created_by null/self and group admin or `hr_can_access_scope(...,'write')`. No authenticated INSERT grant appeared in the grant inspection, so this UI insert may also fail at table privilege level. | Blocked by Preview UI safety flag. Do not enable until grant/policy/HR provisioning design is resolved. |
| `4059` | INSERT `departments` | Authenticated INSERT grant; parent-level requires `is_group_admin`; subsidiary-level requires `can_manage_unit` | Blocked by Preview UI safety flag. |
| `4062` | INSERT `projects` | Authenticated INSERT grant; parent-level requires `is_group_admin`; subsidiary-level requires `can_manage_unit` | Blocked by Preview UI safety flag. |

Other actions:
- Sign-in, sign-out, password recovery, and public sign-up use Supabase Auth, not these corporate-table mutation paths.
- The HR location-change request form explicitly says no request is submitted; no workflow endpoint is connected.
- No audit-log insert is called by the current page.
- The investment Buy/Sell controls are disabled and do not create orders, accept funds, or create ownership.

**Important:** A JavaScript feature flag is not a database security boundary. Existing authenticated grants and RLS still govern direct REST/API requests and any other connected client. Do not rely on the Preview form lock as a substitute for database policy controls.

## 5. Portal-by-portal access target versus current implementation

| Portal | Current client behaviour | Required safe behaviour before release |
|---|---|---|
| Public | Confirms email/profile then stops with “public information portal is not yet published”; no internal dashboard opened | Keep this fail-closed state until an intentionally published public surface exists. No internal table queries or memberships. |
| Stakeholder | Active `viewer` membership passes; same internal dashboard shell and common internal loaders run; audit policy may still permit subsidiary audit rows | Do not activate yet. Require a separate approved stakeholder entitlement and audience-scoped publication layer. No internal companies/subsidiaries/departments/projects/HR/audit/membership queries. Fix audit RLS first. |
| Employee | Active subsidiary `staff` or `manager` membership passes; same dashboard shell and group loaders run; HR loader also runs | Separate Employee landing/navigation. Load only assigned subsidiary and explicitly permitted fields. HR self-service and manager/HR functions must be separate scopes. Do not require all eight subsidiaries. |
| CEO | Active parent-level `owner` membership passes | Exclusive parent-level owner only. Group-wide registry, oversight and HR data only as allowed by database policies. Keep owner lifecycle and last-owner protections. |

## 6. Stage 1 SQL proposal: compatibility decision

The proposed four-table policy hardening is directionally safer than the current generic helper usage, but it is **not ready to execute**.

| Proposed policy target | Expected effect | Required UI / policy work first |
|---|---|---|
| `companies_read` | Excludes viewer; internal roles only | Keep company parent identity visible to internal authorised users only. |
| `subsidiaries_read` | CEO/group admin sees all; employee sees matching unit only | Replace current eight-subsidiary all-or-nothing registry loader with distinct CEO and Employee loaders. |
| `departments_read` | Parent departments restricted to owner/group admin; subsidiary departments scoped | Update department and HR filter views to handle partial, scoped result sets. |
| `projects_read` | Parent projects restricted to owner/group admin; subsidiary projects scoped | Update project metrics and joins for scoped data; verify project creator profile visibility. |
| `audit_logs_read` (now included in the commented Stage 1 proposal) | Proposal restricts SELECT to `public.is_group_admin(company_id)`, which read-only inspection confirmed means an active parent-level owner or group_admin | Conservative parent-admin-only audit access; subsidiary-level auditors would need a separate time-bounded entitlement. The proposal is not executed. |
| Not changed: `profiles_read`, `memberships_read` | Self/admin profile access; self/group-admin membership access | Do not assume ordinary employees can see the workforce directory or all profile labels. Create a narrowly scoped directory surface only if approved. |
| Not changed: HR policies | HR scope helpers remain authoritative | Map each HR panel to self, manager, HR, and parent owner access; do not grant HR access merely for portal entry. |

## 7. Required next implementation sequence

1. Keep Public and Stakeholder portals fail-closed; remove Stakeholder's ability to enter the shared internal dashboard until its own publication surface and entitlement exist.
2. Implement a portal-aware dashboard shell and per-portal navigation/view allow-list. This is a UX boundary in addition to RLS, not a replacement for RLS.
3. Split corporate registry loading into CEO group-wide registry and Employee assigned-subsidiary view. The employee loader must not expect eight subsidiary rows.
4. The commented SQL proposal now narrows `audit_logs_read` to active parent-level owner/group_admin only. Before any execution, test that viewer/stakeholder, staff, manager and subsidiary-admin accounts are denied audit rows through direct REST calls, while owner/group_admin accounts are allowed. Design separate scoped auditor entitlements only if required.
5. Define a minimal, approved team-directory data contract if employees need colleague names. Do not broaden `profiles_read` to all authenticated users.
6. Map HR panels separately: own employee record, manager reporting scope, HR role assignment, work locations, assignments, and group administration. Confirm the CEO's exact HR scope under the helper functions.
7. Resolve the `hr_employees` INSERT grant/policy mismatch before enabling employee provisioning; provisioning should be a controlled owner/HR workflow, not an open employee action.
8. Create pgTAP RLS tests for anon, public, pending/approved stakeholder, viewer, staff, manager, subsidiary admin, group admin, and parent owner. Assert both allowed and denied rows for every affected table.
9. Only then revise the Stage 1 SQL proposal, inspect grants and function EXECUTE privileges, run advisors, and request separate explicit approval before any database write.
10. Keep Preview writes locked and PR #9 draft. Do not touch OGH Main, create another Supabase project, upgrade, or incur charges.

## 8. Verification notes

- Source file reviewed: `index.html` on `codex/ogh-preview-portal-foundation`, blob SHA `f006888ddd8d1a38ae1d4531798dcfe458230028`.
- Database inspection used read-only SELECTs against `pg_policies` and `information_schema.role_table_grants` for the named tables.
- The current policy inventory confirms authenticated table grants for the listed internal tables and RLS filtering; no anon grants were returned for those inspected tables.
- This review did not alter Supabase schema, policies, grants, rows, Auth users, Storage, Realtime, or billing. The proposed audit policy remains inside the non-executable SQL comment and has not been applied.
- This review did not deploy the Preview site or change OGH Main.
- Supabase's current guidance requires reviewing both table grants and RLS policies and adding positive and negative policy tests; a policy-only review is not a complete security certification. See [Supabase Row Level Security documentation](https://supabase.com/docs/guides/database/postgres/row-level-security) and [Securing your API](https://supabase.com/docs/guides/api/securing-your-api).

## 9. Preview UI separation implemented on the feature branch

A subsequent Preview-only code change now applies the following client-side separation:

- CEO activation runs the existing group-wide registry, department, project, audit and HR loaders.
- Employee activation requires active staff/manager memberships to resolve to exactly one distinct subsidiary ID. If there are zero or multiple subsidiary scopes, activation is denied.
- Employee corporate registry query filters to that assigned subsidiary and validates exactly one active approved OGH subsidiary record; it no longer expects all eight.
- Employee department and project queries explicitly filter by the assigned subsidiary ID.
- Employee navigation is limited to Businesses, the assigned Subsidiary Dashboard, Departments and Projects. The route guard independently rejects other dashboard view IDs.
- Employee activation does not call the group audit loader or HR directory loader. The HR panel displays a clear notice that employee self-service is not yet published.
- The subsidiary workspace's membership query is restricted to the signed-in employee's own membership, and its label now describes the employee's own appointment rather than a workforce directory.
- Stakeholder activation now stops before membership lookup and before any internal dashboard loader. Public continues to stop before internal data access.
- Sign-out clears the active portal and membership context and returns to portal selection.

**Security limitation remains:** these are client-side query filters and route controls. They reduce accidental UI exposure and prevent the current shared dashboard from loading broad data for an employee, but they are not a substitute for RLS. The live database still has the previously documented broad company-level SELECT policy for active memberships until a separately reviewed and explicitly approved migration is applied. A user who can issue direct Supabase API requests may still be governed by those existing broader policies. Therefore this branch is not ready to deploy to real employee or stakeholder accounts, and no claim of server-enforced isolation is made.

No database policy, table, grant, row, Auth user, or billing setting was changed by this UI implementation. The Preview write lock remains enabled. PR #9 remains draft.


## 10. Current-state corrections (2026-12-08)

The current `index.html` on this branch is newer than several earlier line-item descriptions in this inventory. Where earlier rows conflict with this section, use this current-state record:

- Portal activation first verifies a confirmed email and matching self-profile. Public then stops before internal queries; Stakeholder stops before membership lookup; neither opens the internal dashboard.
- Stakeholder does **not** currently query or accept a `viewer` membership. The earlier row in section 2 saying Stakeholder filters `viewer` is stale.
- CEO membership query filters active `owner` membership with null subsidiary scope. CEO then invokes group-wide registry, departments, projects, audit and HR-directory loaders.
- Employee membership query filters active `staff`/`manager` memberships with non-null subsidiary scope and rejects zero or multiple distinct subsidiary IDs. Employee registry, departments and projects are filtered to that one subsidiary. Employee route/navigation allow-list excludes HR, audit, reports and group-wide views; employee HR self-service is not published.
- `openDashboardView()` checks `PORTAL_VIEW_ACCESS[activePortalRole]` as well as the known view IDs. This is a client-side route guard, not a database security boundary.
- Sign-out clears `activePortalMembership`, `activePortalRole`, `activeSessionUserId` and `selectedPortal` before returning to portal selection.
- The earlier portal-by-portal row describing Stakeholder as passing a viewer membership and Employee as loading shared group loaders/HR is stale; it is superseded by this section.

The database policies/grants have not been changed. Existing direct API access remains governed by those policies and may be broader than the intended portal separation. The Preview write flag blocks selected UI form handlers only; it does not make the shared database globally read-only. No database, Auth, Storage, Realtime, billing, OGH Main, merge or deployment changes were made. PR #9 remains draft and undeployed. The only available authorised test identity is the CEO owner; other role-specific tests remain blocked rather than simulated.
