# OGH Governance & Operations Control Centre — First Release

**Status:** Merged into `main` and deployed to GitHub Pages  
**Application file:** `index.html`  
**Production branch:** `main`  
**Merge commit:** `d06cadd525dfae2318710671c4a17ad5b9e4dcd4`  
**Supabase:** Existing OGH production project inspected read-only; no schema or data changes made.

## Delivered interface

A CEO-only **Governance & Operations Control Centre** is available from the More directory. It uses the existing CEO portal authorization and dashboard navigation; it does not create a second login or independent role system.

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

The live project contains:
- `public.companies`
- `public.subsidiaries`
- `public.departments`
- `public.ogh_board_members`
- `public.ogh_board_meetings`
- `public.ogh_board_resolutions`
- `public.ogh_board_committees`
- `public.ogh_board_committee_members`
- Corporate roadmap tables, including `ogh_corporate_milestones`
- `public.audit_logs`
- `public.ogh_company_governance_locks`

Read-only inspection confirmed that `public.is_group_admin(company_id)` includes an active parent-level `owner` or `group_admin` membership. Existing board-register RLS policies use this helper. No new authorization shortcut was introduced.

### Verified record counts at the 2026-12-09 review

| Record set | Count |
|---|---:|
| Parent company | 1 |
| Subsidiary records | 8 |
| Department records | 0 |
| Board-member records | 0 |
| Board committees | 0 |
| Board committee memberships | 0 |
| Board meetings | 0 |
| Board resolutions | 0 |
| Audit log events | 0 |
| Governance lock records | 1 |

The eight existing subsidiary codes are present and unique: `CAPITAL_MARKETS`, `FINANCIAL_SERVICES`, `TECHNOLOGIES`, `ENERGY`, `AGRI_VENTURES`, `HEALTHCARE`, `INFRASTRUCTURE` and `MEDIA`.

These are OGH database registry records. A record's `active` status is not proof of legal incorporation, licence status, funding or operational activity.

## Security and data integrity

- The module is visible only to the CEO portal through the existing `data-required-role` handling and CEO view allowlist.
- Data is retrieved through the existing Supabase client and current RLS policies.
- No browser-side role value grants database permission.
- All displayed database text is escaped before rendering into HTML.
- Empty registers remain empty; no sample board, meeting, resolution, risk or action records are fabricated.
- Existing `OGH_PRODUCTION_WORKFLOWS_ENABLED = false` remains unchanged.
- No INSERT, UPDATE or DELETE operation was added to the Governance & Operations module.
- No SQL was executed and no Supabase migration, policy, grant, function, Auth user, Storage object or production record was changed.

## Security review follow-up

A read-only Supabase Security Advisor review on 2026-12-09 reported:
- Four RLS-enabled tables with no policies. Catalog inspection showed no `anon` or `authenticated` table grants on those four tables at review time; their intended access model still requires review.
- Six public `SECURITY DEFINER` helper functions executable by `authenticated`. These functions are referenced by existing RLS policies, so they must not be blindly revoked or changed.
- Leaked-password protection disabled in Supabase Auth.

These findings require a separate, dependency-aware security review. The audit-log client INSERT path has since been locked down in a separate migration; the six helper functions, four fail-closed tables and Auth password setting remain under review. See [OGH Security Hardening Review](OGH-SECURITY-HARDENING-REVIEW.md).

## Not yet activated

The following require approved business rules, a reviewed schema, RLS/grants, server-side enforcement and audit testing before accepting records:
1. Delegated authority matrix, including reserved matters and approved monetary limits.
2. Executive action register with owners, due dates, status transitions and completion evidence.
3. Group risk register and an approved scoring methodology.
4. Compliance obligations register with entity scope, source, due dates, evidence and verification.
5. Auditable server-side write workflows and maker-checker approval controls.

Existing roadmap milestones are not relabelled as executive actions. Existing listing-readiness assessments are not presented as a complete compliance register.

## Deployment verification

- Pull request #5 was squash-merged into `main`.
- Main commit: `d06cadd525dfae2318710671c4a17ad5b9e4dcd4`.
- GitHub Actions run #28 completed successfully, including HTML / portal / uploaded-image validation, inline JavaScript syntax validation, asset reassembly and GitHub Pages deployment.
- Workflow: https://github.com/otienoleakey133-sys/ochii-global-holdings-ltd/actions/runs/48291922253
- Production URL: https://otienoleakey133-sys.github.io/ochii-global-holdings-ltd/
- A separate manual phone/browser acceptance test was not performed as part of that deployment verification.

## Next implementation gate

The next design and security review is documented in [OGH Governance & Operations — Data Model and Control Design](OGH-GOVERNANCE-OPERATIONS-DATA-MODEL.md). It is a proposal only; no new schema or write workflow is authorised by that document.
