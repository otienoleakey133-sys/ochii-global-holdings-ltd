# Phase 1 — Board and Committee Governance

**Programme:** OGH Corporate Development Workflow dated 9 December 2026  
**Phase:** 1 — Corporate Foundation  
**Workstream:** F1_BOARD — Board and committee governance  
**Implementation status:** First read-only governance register enhancement committed to `main`; automated deployment validation pending; device acceptance pending.

## Objective

Establish a reliable governance register for board composition, committee structures, committee memberships, meetings and formal resolutions. The platform must distinguish proposed governance arrangements from formally approved appointments and decisions.

## First implementation delivered

The CEO-only Governance & Operations Control Centre now reads the following existing Supabase tables under the existing authenticated session and row-level security policies:

- `ogh_board_members` — names, role titles, director categories, appointment dates, end dates and recorded status.
- `ogh_board_committees` — committee names, codes, mandates and recorded status.
- `ogh_board_committee_members` — recorded links between committee and board-member records, roles and terms.
- `ogh_board_meetings` — meeting type, schedule and status.
- `ogh_board_resolutions` — resolution title, status, approval date and reference.

The module escapes database text before rendering it and displays honest empty states. It does not infer appointments from user accounts, create committee structures, or treat proposed records as active.

## Security boundary

- Existing CEO portal access and Supabase RLS remain authoritative.
- Existing policies for board members, committees, committee memberships, meetings and resolutions restrict access to authenticated group administrators through `ogh_private.is_group_admin(company_id)`.
- This enhancement adds read queries only. It introduces no INSERT, UPDATE or DELETE client workflow.
- No schema, policy, grant, function, trigger, Auth account, storage object or production record was changed.
- `OGH_PRODUCTION_WORKFLOWS_ENABLED = false` remains mandatory.
- No board member, committee, committee member, meeting or resolution has been fabricated.

## Verified baseline before implementation

At the start of this work, the connected OGH database contained zero records in each of the five board governance registers listed above. Existing RLS policies were present on all five tables. The only configured policy on each table was the authenticated group-admin policy using `ogh_private.is_group_admin(company_id)` for both row visibility and write checks.

## Required next work within F1_BOARD

1. Confirm the legally appointed directors and supporting appointment instruments.
2. Approve the board's composition, terms, director categories and reserved matters.
3. Approve committee mandates and membership appointments.
4. Establish controlled meeting scheduling, attendance and minutes records.
5. Establish resolution drafting, approval, execution and evidence controls.
6. Design maker-checker approval and immutable server-side audit events before enabling writes.
7. Test CEO, employee and stakeholder negative access cases using approved test identities and non-production fixtures.

## Acceptance criteria

- Board and committee records are supported by authoritative documents.
- Proposed, active, ended, suspended and dissolved statuses are displayed accurately.
- Committee membership references resolve to the correct board and committee records.
- Meeting minutes and resolution approval references are traceable to evidence.
- RLS blocks all unauthorised roles and cross-company access.
- Write workflows are separately reviewed, tested and expressly approved before activation.
- Mobile rendering is verified on an actual device.

## Deployment and acceptance

A successful GitHub Actions run demonstrates automated validation and publication only. It does not prove that the interface renders correctly on every device or that formal governance records exist. Manual CEO-session and Android acceptance tests remain outstanding.
