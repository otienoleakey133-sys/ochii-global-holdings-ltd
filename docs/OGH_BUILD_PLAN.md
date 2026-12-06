# OGH Main Platform — Development Plan

## Working rules

- Development branch: `codex/ogh-main-development`
- Production branch: `main` (do not modify or deploy from this workstream).
- Existing security pull request #1 remains separate and in Draft.
- No production merge, Pages deployment, Supabase schema mutation, membership mutation, policy change, or governance-trigger change is authorized by this plan.
- Treat Supabase as the source of truth. Do not fabricate business, employee, project, or financial metrics.
- Use the existing Supabase publishable key in browser code only; never expose a service-role or secret key.
- Every data feature must be reviewed against grants, RLS policies, and actual relationships before implementation.

## Existing database inventory (read-only inspection)

The current public schema contains these tables, all with RLS enabled:

- `companies`: parent-company identity and status.
- `subsidiaries`: subsidiary records linked to a parent company.
- `profiles`: user profile details.
- `memberships`: user-to-company/subsidiary assignments and roles.
- `departments`: group or subsidiary departments and department heads.
- `projects`: projects linked to the company, subsidiary, and optionally department.
- `audit_logs`: recorded actions and entity references.
- `ogh_company_governance_locks`: governance lock versioning.

This is an inventory only. It does not authorize database changes. Table visibility/count metadata is not treated as proof that a particular user's queries will return records.

## Delivery sequence

### Milestone 0 — Foundation and verification
- Confirm the exact deployed source, branch, and preview workflow.
- Re-check current schema, constraints, grants, and RLS for each module before using it.
- Define navigation, error handling, loading states, and a consistent data-access layer.
- Keep all development isolated from production.

### Milestone 1 — Executive Command Centre
- Build a useful group overview using only verified company and subsidiary records.
- Show registry status and freshness/error state.
- Clearly label metrics that are not yet backed by data as unavailable or under development.
- Add safe navigation entry points for later modules.
- Do not add made-up employee, revenue, project, or geographic totals.

### Milestone 2 — Corporate structure and governance views
- Present the parent company, eight subsidiary records, departments, and authorised leadership assignments.
- Read-only first; no membership appointment or governance changes from the dashboard.

### Milestone 3 — Projects and operations
- Use the existing projects and departments model only after validating access rules and required workflows.

### Later modules — subject to data-model design and approval
- Finance and consolidated reporting.
- Human resources and workforce records.
- Investment and portfolio management.
- Audit, approvals, and advanced governance reporting.

These later domains must not be represented as implemented until their data model, access controls, and workflows have been designed and verified.

## Acceptance gates

For each milestone:
1. Inspect the current source and database schema.
2. Document the intended user roles and permitted actions.
3. Verify RLS and grants before exposing data.
4. Implement on this development branch only.
5. Run automated validation and targeted tests.
6. Review the complete diff and test failure/denial states.
7. Obtain explicit approval before any production merge or deployment.
