# OGH Governance & Operations Control Centre — First Release

**Status:** Implemented on the Phase 3 feature branch; read-only release  
**Application file:** `index.html`  
**Target branch:** `feature/ogh-enterprise-operations-governance`  
**Production:** Main remains unchanged  
**Supabase:** Existing project inspected read-only; no schema or data changes made.

## Delivered interface

A CEO-only **Governance & Operations Control Centre** has been added to the More directory. It uses the existing CEO portal authorization and existing dashboard navigation; it does not create a second login or independent role system.

The page currently provides:
- Parent-company verification.
- Subsidiary registry table and expected-code completeness check.
- Department registry with subsidiary filter.
- Board-member / appointment count.
- Board and executive meeting register.
- Board resolution register.
- Explicit readiness indicators for the delegated authority matrix, executive action tracker, group risk register and consolidated compliance register.

The interface is responsive and uses the existing OGH navy / gold visual system.

## Existing Supabase structures reused

The live project already contains:
- `public.companies`
- `public.subsidiaries`
- `public.departments`
- `public.ogh_board_members`
- `public.ogh_board_meetings`
- `public.ogh_board_resolutions`
- Corporate roadmap tables, including `ogh_corporate_milestones`
- `public.audit_logs`

Read-only inspection confirmed that `public.is_group_admin(company_id)` includes an active parent-level `owner` or `group_admin` membership. Existing board-register RLS policies use this helper. No new authorization shortcut was introduced.

### Read-only snapshot at implementation time

| Record set | Observed count |
|---|---:|
| Parent company | 1 |
| Subsidiary records | 8 |
| Department records | 0 |
| Board-member records | 0 |
| Board meetings | 0 |
| Board resolutions | 0 |

The eight existing subsidiary codes were present and unique: `CAPITAL_MARKETS`, `FINANCIAL_SERVICES`, `TECHNOLOGIES`, `ENERGY`, `AGRI_VENTURES`, `HEALTHCARE`, `INFRASTRUCTURE`, and `MEDIA`.

These are OGH database registry records. A record's `active` status is not proof of legal incorporation, licence status, funding or operational activity.

## Security and data integrity

- The module is visible only to the CEO portal through the existing `data-required-role` handling and CEO view allowlist.
- Data is retrieved through the existing Supabase client and current RLS policies.
- No browser-side role value grants permission.
- All displayed database text is escaped before insertion into HTML.
- Empty registers remain empty; no sample board, meeting, resolution, risk or action records are fabricated.
- Existing `OGH_PRODUCTION_WORKFLOWS_ENABLED = false` remains unchanged.
- No INSERT, UPDATE or DELETE operation was added.
- No SQL was executed and no Supabase migration, policy, grant, function, Auth user, Storage object or record was changed.

## Not yet activated

The following require a separately reviewed schema and workflow before they can accept records:
1. Delegated authority matrix, including reserved matters and approved monetary limits.
2. Executive action register with owners, due dates, status transitions and completion evidence.
3. Group risk register and an approved scoring methodology.
4. Consolidated compliance obligations register with entity scope, source, due dates, evidence and verification.
5. Auditable server-side write workflows and maker-checker approval controls.

Existing roadmap milestones are not relabelled as executive actions. Existing listing-readiness assessments are not presented as a complete compliance register.

## Validation

- Updated the feature branch only.
- GitHub Actions HTML / portal-gate / uploaded-asset validation passed.
- GitHub Actions inline JavaScript syntax validation passed.
- Deployment job was skipped for this pull request; no GitHub Pages deployment was performed.
- Main branch and production Supabase project remain unchanged.

## Next implementation gate

Before enabling writes, approve the action, authority, risk and compliance data model; review table grants and RLS policy composition; define immutable audit behaviour; add positive and negative authorization tests; then apply the migration in a controlled and explicitly approved database change.
