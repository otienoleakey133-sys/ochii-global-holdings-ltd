/*
===============================================================================
OGH FOUR-PORTAL SECURITY — SQL CHANGE PROPOSAL (NOT EXECUTABLE)
===============================================================================

STATUS: REVIEW DRAFT ONLY. DO NOT RUN THIS FILE.
DATABASE: Existing OGH Supabase project shared by Preview and Main.
PURPOSE: Propose a narrow hardening of existing internal registry read policies.

SAFETY:
- This entire file is inside a SQL block comment by design.
- It has no database effect when opened or submitted to PostgreSQL.
- Do not remove the opening or closing comment delimiters.
- Do not paste into the Supabase SQL Editor or run against any environment.
- No schema, policy, grant, row, or function has been changed by creating this file.

WHY THIS IS ONLY A FIRST-STAGE PROPOSAL:
- It hardens existing internal registry reads by excluding the broad viewer role.
- It does not yet implement public or stakeholder publication tables/entitlements.
- It does not alter employee HR policies, memberships, investor application
  approval, CEO ownership triggers, or write policies.
- Before conversion to a real migration, confirm every consumer query in Preview
  and Main, then test the policy predicates with real test identities.
- The database currently has no approved public/stakeholder entitlement schema.
  Do not infer stakeholder approval from membership role 'viewer'.

CURRENT POLICY TARGETS CONFIRMED BY READ-ONLY INSPECTION:
- companies_read
- subsidiaries_read
- departments_read
- projects_read
- audit_logs_read (existing subsidiary predicate is too broad for stakeholder isolation)

CURRENT SECURITY HELPERS:
- public.has_company_access(uuid): any active membership; too broad for these
  four-portal audience boundaries.
- public.can_access_unit(uuid): allows a user with a matching subsidiary
  membership, or parent owner/group_admin; does not enforce the exact
  employee/stakeholder audience required by this design.
- public.ogh_is_company_owner(uuid): active parent-level owner check. Preserve.
- public.is_group_admin(uuid): active parent-level owner or group_admin check;
  confirmed by read-only function-definition inspection. This is the proposed
  conservative audit-log reader predicate.
- Existing privileged-membership triggers protect owner/group_admin changes and
  the last active parent-level owner. Preserve and test those triggers.

===============================================================================
PROPOSED SQL — FOR REVIEW ONLY
===============================================================================

-- A purpose-specific predicate for internal company registry visibility.
-- Viewer/stakeholder memberships are intentionally excluded.
CREATE OR REPLACE FUNCTION ogh_private.ogh_has_internal_company_access(
    p_company_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
    SELECT EXISTS (
        SELECT 1
        FROM public.memberships AS m
        WHERE m.user_id = (SELECT auth.uid())
          AND m.company_id = p_company_id
          AND m.status = 'active'
          AND m.role IN (
              'owner',
              'group_admin',
              'subsidiary_admin',
              'manager',
              'staff'
          )
    );
$function$;

-- A purpose-specific predicate for subsidiary/department/project reads.
-- Parent-level records are restricted to parent owner/group_admin.
-- Subsidiary-level records are restricted to the matching subsidiary and
-- approved internal roles, with parent owner/group_admin oversight.
CREATE OR REPLACE FUNCTION ogh_private.ogh_can_read_internal_unit(
    p_company_id uuid,
    p_subsidiary_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
    SELECT EXISTS (
        SELECT 1
        FROM public.memberships AS m
        WHERE m.user_id = (SELECT auth.uid())
          AND m.company_id = p_company_id
          AND m.status = 'active'
          AND (
              (
                  p_subsidiary_id IS NULL
                  AND m.subsidiary_id IS NULL
                  AND m.role IN ('owner', 'group_admin')
              )
              OR
              (
                  p_subsidiary_id IS NOT NULL
                  AND (
                      (
                          m.subsidiary_id IS NULL
                          AND m.role IN ('owner', 'group_admin')
                      )
                      OR
                      (
                          m.subsidiary_id = p_subsidiary_id
                          AND m.role IN (
                              'subsidiary_admin',
                              'manager',
                              'staff'
                          )
                      )
                  )
              )
          )
    );
$function$;

-- SECURITY DEFINER functions must not retain PostgreSQL's default PUBLIC
-- EXECUTE grant. These grants intentionally allow authenticated callers only.
REVOKE ALL ON FUNCTION
    ogh_private.ogh_has_internal_company_access(uuid)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION
    ogh_private.ogh_has_internal_company_access(uuid)
    TO authenticated;

REVOKE ALL ON FUNCTION
    ogh_private.ogh_can_read_internal_unit(uuid, uuid)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION
    ogh_private.ogh_can_read_internal_unit(uuid, uuid)
    TO authenticated;

-- Company identity is visible to authenticated internal OGH members only.
DROP POLICY IF EXISTS companies_read ON public.companies;
CREATE POLICY companies_read
ON public.companies
FOR SELECT
TO authenticated
USING (
    ogh_private.ogh_has_internal_company_access(id)
);

-- A subsidiary member sees their assigned subsidiary only.
-- Parent owner/group_admin sees all subsidiaries under the company.
DROP POLICY IF EXISTS subsidiaries_read ON public.subsidiaries;
CREATE POLICY subsidiaries_read
ON public.subsidiaries
FOR SELECT
TO authenticated
USING (
    ogh_private.ogh_can_read_internal_unit(company_id, id)
);

-- Parent-level departments are parent-admin only. Subsidiary departments
-- are visible only to the assigned subsidiary's internal team and parent admins.
DROP POLICY IF EXISTS departments_read ON public.departments;
CREATE POLICY departments_read
ON public.departments
FOR SELECT
TO authenticated
USING (
    ogh_private.ogh_can_read_internal_unit(company_id, subsidiary_id)
);

-- Parent-level projects are parent-admin only. Subsidiary projects are visible
-- only to the assigned subsidiary's internal team and parent admins.
DROP POLICY IF EXISTS projects_read ON public.projects;
CREATE POLICY projects_read
ON public.projects
FOR SELECT
TO authenticated
USING (
    ogh_private.ogh_can_read_internal_unit(company_id, subsidiary_id)
);

-- Audit records are sensitive governance/security data. The existing policy
-- also allowed any matching subsidiary membership through can_access_unit(),
-- which does not distinguish viewer from internal roles. Until a separately
-- approved scoped-auditor entitlement exists, restrict audit reads to active
-- parent-level owner/group_admin accounts only. This prevents subsidiary
-- viewers/stakeholders and ordinary employees from reading audit rows.
DROP POLICY IF EXISTS audit_logs_read ON public.audit_logs;
CREATE POLICY audit_logs_read
ON public.audit_logs
FOR SELECT
TO authenticated
USING (
    public.is_group_admin(company_id)
);

===============================================================================
EXPECTED EFFECT OF THIS PROPOSAL
===============================================================================

- Public/anonymous users: no access to these internal tables.
- Active viewer membership: no access to the internal registry read surfaces
  or audit logs. A viewer must not be treated as an approved stakeholder.
- Active staff/manager/subsidiary_admin: can read their own subsidiary and its
  departments/projects; cannot read other subsidiaries, parent-level
  departments/projects, or audit logs.
- Active parent owner/group_admin: can read group-wide companies, subsidiaries,
  departments, projects and audit logs.
- CEO eligibility remains separately governed by
  public.ogh_is_company_owner(company_id), requiring active parent-level owner.

IMPORTANT COMPATIBILITY RISK:
- The proposed audit_logs_read policy intentionally removes subsidiary-level
  audit visibility for all non-parent-admin accounts. If subsidiary auditors
  later require access, define a separate time-bounded, subsidiary-scoped audit
  entitlement and test it; do not reuse generic viewer or can_access_unit access.
- Existing Preview/Main pages may currently expect a subsidiary-scoped employee
  to read the complete subsidiaries list or parent-level departments/projects.
  This proposal would narrow those reads. UI query requirements must be mapped
  and regression-tested before implementation.
- This proposal does not grant stakeholder access to investment materials.
  A separate approved stakeholder entitlement/publication model is required.
- This proposal does not grant public access to public company summaries.
  A separate deliberately published public data surface is required.

PRE-DEPLOYMENT VALIDATION REQUIRED:
1. Verify the ogh_private schema privileges for authenticated and confirm these
   two functions are not exposed through the Data API.
2. Verify the functions' ownership and ensure their SECURITY DEFINER owner is
   a trusted migration role with the required table access.
3. Run Supabase security advisors and inspect all function EXECUTE grants.
4. Test SELECT as anon, public account, pending stakeholder, approved
   stakeholder, viewer, staff, manager, subsidiary_admin, group_admin, and CEO.
5. Test cross-company and cross-subsidiary IDs, including direct REST calls.
6. Test Preview and Main UI query compatibility before any production release.
7. Review all remaining policies on HR, memberships, investor_applications,
   Storage, views, RPC functions, and Realtime separately. The audit policy
   proposed above is deliberately parent-admin-only until scoped auditor roles
   and a complete audit access matrix are designed.
8. Only after written approval, generate a proper migration using the Supabase
   CLI workflow and deploy in a controlled, reversible maintenance window.

ROLLBACK PLAN (FOR FUTURE IMPLEMENTATION ONLY):
- Restore the exact original policy expressions captured from pg_policies.
- Drop only the two new ogh_private helper functions after confirming no
  dependent policy or object references them.
- Re-run the complete positive and negative RLS test suite.
- Do not blindly restore broad viewer access as a workaround.

===============================================================================
END OF REVIEW DRAFT — NO DATABASE OPERATIONS PERFORMED
===============================================================================
*/
