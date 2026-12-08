# OGH Preview — Four-Portal Security Verification Plan

**Status:** Test plan only; no test identities or database changes created.
**Branch:** `codex/ogh-preview-portal-foundation`
**Related PR:** #9 (draft; do not merge or deploy).
**Database:** Existing Supabase project shared by Preview and Main.
**Execution status:** NOT EXECUTED. This document defines required tests; it is not evidence that access controls pass.

## 1. Non-negotiable safety conditions

- Do not create a Supabase project, upgrade a plan, or incur paid usage.
- Do not execute SQL, alter schema/policies/grants/data/Auth/Storage/Realtime, or change Edge Functions under this task.
- Do not change OGH Main.
- Keep Preview write controls disabled.
- Keep Public and Stakeholder fail-closed; do not enable their internal dashboard access.
- Keep CEO access exclusive to the designated active parent-level `owner` membership. A portal choice, profile field, user metadata, or ordinary signup must never confer CEO rights.
- Keep PR #9 draft and unmerged until all release gates are independently satisfied.

## 2. Test identities required

Use only existing, explicitly authorised test accounts. Do not create or promote users, change memberships, or alter live records merely to manufacture test cases.

| Identity | Required state | Expected portal eligibility |
|---|---|---|
| Anonymous | No authenticated session | Public landing content only; no internal rows |
| Public account | Confirmed identity; no OGH membership | Public portal only; published public content only when implemented |
| Pending stakeholder | Application pending; no approved entitlement | No stakeholder materials or internal data |
| Approved stakeholder | Explicit approved entitlement with scope and validity | Only published stakeholder material matching that entitlement; this surface is currently not implemented |
| Viewer | Active legacy `viewer` membership | Must not be treated as an approved stakeholder; no internal registry or audit access under the target policy |
| Employee A | Active `staff` membership in Subsidiary A | Assigned subsidiary only; no group-wide or HR directory access by default |
| Employee B | Active `staff` membership in Subsidiary B | Subsidiary B only; no access to Employee A's private record |
| Manager | Active `manager` membership in one subsidiary | Assigned operational scope only; HR/reporting access only where separately authorised |
| Subsidiary admin | Active subsidiary-scoped admin membership | Assigned subsidiary administration only; no parent-owner/CEO privileges |
| Group admin | Active parent-level `group_admin` membership | Group administration within the existing governance model; never CEO owner status |
| CEO owner | Active parent-level `owner` membership with null subsidiary scope | Exclusive CEO eligibility and authorised group-wide oversight |

If one or more identities do not already exist, mark the corresponding tests **BLOCKED**. Do not change live access records to make a test pass.

## 3. Database RLS positive and negative tests

Run these only in a separately authorised, isolated test environment or with a later explicit approval for a reviewed test procedure. No such execution is authorised by this plan.

| Data surface | Positive case | Negative cases that must return no unauthorised rows / deny access |
|---|---|---|
| `companies` | Active internal OGH roles see only their permitted company | anon, public, pending stakeholder, viewer |
| `subsidiaries` | Parent owner/group admin sees all approved subsidiaries; employee sees only assigned subsidiary | Employee A querying B; viewer; public; pending/approved stakeholder without a dedicated published surface |
| `departments` | Internal user sees departments within permitted scope | Cross-subsidiary IDs; parent-level rows for subsidiary-only user; public/stakeholder/viewer |
| `projects` | Internal user sees projects within permitted scope | Cross-subsidiary and cross-company IDs; public/stakeholder/viewer |
| `memberships` | User reads own membership; parent group admin reads only permitted administration scope | Employee reads colleagues' membership rows; user attempts to enumerate another subsidiary; any self-promotion or owner assignment |
| `profiles` | User reads own profile; authorised admin sees only permitted profile fields | Employee enumerates unrelated profiles; profile edits or user metadata cannot elevate role |
| `audit_logs` | Parent owner/group admin under the proposed conservative policy | viewer, staff, manager, subsidiary admin, public, stakeholder; direct REST queries must not bypass the policy |
| `hr_employees` | Employee reads own linked record; explicitly authorised HR/manager scope reads only permitted records | Employee A reads B; ordinary staff/manager reads HR directory without HR scope; public/stakeholder |
| HR history, reporting, work locations, assignments | Explicit employee self/HR scope as defined by each existing helper | Unrelated employee, wrong subsidiary/department, expired/revoked HR assignment |
| Sensitive HR identity/private/grant tables | Only a specifically authorised future workflow, if one is approved | All ordinary portals and direct REST/API attempts; preserve current deny-by-default posture |
| `investor_applications` | Applicant reads own application; authorised reviewer reviews within existing policy | Applicant reads another applicant; no application status may itself confer stakeholder data entitlement |
| Writes to corporate/HR records | Only a separately authorised role and server-side policy may perform approved writes | Public, stakeholder, viewer, ordinary employee, and any unauthorised direct REST insert/update/delete |

For every table, test both row visibility and table privileges. RLS does not replace GRANT checks, and a hidden UI element is not a security control.

## 4. Privilege-escalation and lifecycle tests

- Changing the selected portal in browser state does not change database access.
- Editing profile fields, user-editable metadata, URL parameters, request payloads, or local browser storage does not grant a role.
- Employee A cannot change their own membership role, company, subsidiary, department, or status.
- Subsidiary admin and group admin cannot grant themselves or another user parent-level `owner` access.
- The last active parent-level owner cannot be removed or demoted through a delegated path.
- Expired, revoked, or inactive memberships stop granting access.
- Expired/revoked stakeholder approvals and HR role assignments stop granting access.
- Sign-out clears portal context; a prior CEO/employee session cannot leak data into a subsequent account session.
- A user with memberships in multiple subsidiaries is denied the single-subsidiary Employee path unless a separately designed multi-scope workflow is approved.

## 5. Browser and mobile regression tests

On the deployed Preview URL only after a separately approved Preview deployment:

1. Load the site in a fresh private/incognito browser session; verify no internal data loads before authentication.
2. Confirm the four portal cards show their access criteria clearly.
3. Public: signup/sign-in must not open the Executive Command Centre or invoke internal data loaders.
4. Stakeholder: pending, approved, and legacy viewer identities must remain blocked from internal dashboard loaders until the dedicated stakeholder publication and entitlement model exists.
5. Employee A: only the assigned subsidiary, its allowed departments and projects, and the employee's own appointment are displayed.
6. Employee: HR directory, audit, group-wide reports, other subsidiaries, and CEO controls are not reachable through navigation or manually entered view routes.
7. CEO owner: group-wide dashboard loads only after server-verified active parent-level owner eligibility.
8. Non-owner: manually entering CEO routes or changing client state never grants CEO access.
9. Sign out, switch accounts, refresh, use browser back/forward, and verify no stale portal or account data remains.
10. Check narrow Android viewport, text wrapping, buttons, tabs, and bottom navigation without changing the intended layout.

The current PR branch is not deployed as a release. Do not claim these browser tests have passed until they are actually performed on Preview.

## 6. Execution record

| Test group | Status | Evidence required |
|---|---|---|
| Identity availability | BLOCKED / not assessed | Confirmed list of already-existing authorised test identities |
| Database RLS positive tests | NOT EXECUTED | Test output for each role/table |
| Database RLS negative tests | NOT EXECUTED | Direct API denial/zero-row evidence, including cross-subsidiary attempts |
| Grants and function EXECUTE review | NOT EXECUTED in this plan | Read-only privilege inventory and reviewed results |
| Privilege escalation/lifecycle | NOT EXECUTED | Positive and negative test output |
| Preview mobile/browser regression | NOT EXECUTED | Screenshots and observed results from deployed Preview |
| Main compatibility | NOT EXECUTED | Separate read-only query compatibility review; no Main changes |

## 7. Release decision

**Current decision: NO-GO for production or real employee/stakeholder use.**

Reasons:
- The current portal separation in PR #9 is client-side UX/query scoping, not server-enforced isolation.
- The Stage 1 SQL file is a review proposal only and must remain non-executable.
- Public and stakeholder publication surfaces/entitlements are not implemented.
- No direct REST RLS test evidence or manual mobile/browser test evidence is recorded here.
- Preview and Main share a Supabase project, so any future database change requires a separate impact review and explicit approval.

A test passing in the UI is not sufficient. Release requires server-side RLS and GRANT verification, direct API negative tests, portal lifecycle tests, Preview mobile QA, and a separately reviewed approval for any shared-database migration.


## 8. Test-account availability update (2026-12-08)

The only currently reachable authorised account confirmed for this review is the active parent-level CEO owner account. The separate Lucy Britah account is not reachable by the user and is therefore not available as a test identity. No replacement account will be created, promoted, or modified to fill this gap.

| Test target | Current status | Permitted next action |
|---|---|---|
| CEO owner positive path | Available for Preview UI smoke testing only after a separately approved Preview deployment | Verify the existing owner login, group-wide registry and expected CEO navigation. This does not prove RLS isolation. |
| Public positive path | BLOCKED — no reachable authorised public test account | Keep fail-closed; do not create an account for testing without separate approval. |
| Stakeholder positive/negative paths | BLOCKED — no approved stakeholder test identity; no stakeholder entitlement/publication surface implemented | Keep fail-closed; legacy viewer must not be treated as stakeholder approval. |
| Employee positive/negative paths | BLOCKED — no reachable employee test identity | Keep fail-closed; do not add or promote memberships. |
| Cross-role denial and direct REST tests | NOT EXECUTED | Require authorised identities and a separately approved test procedure/environment. |

A successful CEO login must not be reported as verification of the other three portals or as evidence that database RLS is secure. PR #9 remains draft and undeployed; this update changes documentation only.
