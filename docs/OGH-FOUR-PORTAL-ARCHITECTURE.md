# OGH Four-Portal Platform — Architecture Baseline

Status: Architecture reference and prototype baseline. The separate portal pages and their supporting SQL/Edge Function artifacts were developed in Preview. This Main transfer preserves documentation and source prototypes only; it does not move or deploy Supabase migrations or Edge Functions. Verify the current database schema and access policies before enabling stakeholder or employee account workflows.

## Product surfaces

1. Public website — anonymous, read-only access to approved corporate information and published performance.
2. Stakeholder / investor portal — verified external accounts, access only to approved opportunities and each user's own account, investment and transaction records.
3. Employee Self-Service (ESS) — HR-issued invitations, verified employee identity, and self-service access limited to the linked employee record.
4. Executive Command Centre — existing owner / authorised executive application. Existing access gate is preserved.

## Identity model

Use Supabase Auth as the shared identity provider, but do not treat a valid login as a permission. Authorization is derived from server-controlled records and database policies, not user-editable metadata.

Proposed principal classes:
- public_visitor: anonymous public content only.
- stakeholder: verified external user, optionally subject to approval and investor due diligence.
- employee: user linked to exactly one eligible HR employee record.
- executive: existing OGH membership and governance authorization.
- hr_operator: separately scoped HR role assignment; not an employee-wide privilege.

A person may hold more than one relationship in future, but each portal must evaluate its own authorization rules. No role is inferred from a URL, email domain, client-side value, or user_metadata.

## Data boundaries

- Public reporting is served from explicitly curated/published records only. Never expose operational tables wholesale.
- Stakeholder data is tenant/owner scoped. Every portfolio, transaction, document, and application query must enforce the authenticated user's ownership or an explicitly granted relationship.
- Employee access is based on hr_employees.linked_user_id plus employment status and explicit self-service policies. It must not require an OGH executive membership.
- Executive access continues to use the existing governance/membership model.
- HR private contact details and identity documents remain restricted; employee self-service does not automatically grant identity-document access.
- Investment order execution, payments, share allocation, custody, KYC/AML and investor eligibility are separate regulated workflows. UI display is not authority to accept funds or execute trades.

## Current verified constraints

- Existing repository executive app is index.html and has an owner-level session gate.
- Existing HR schema includes hr_employees, hr_employee_private, hr_employee_identity, hr_role_assignments, hr_sensitive_access_grants and hr_audit_logs.
- Existing hr_employees linked_user_id is unique and references auth.users.
- Existing hr_validate_employee trigger currently requires linked users to have an active OGH membership in the employee's company/scope. This must be redesigned deliberately before employee self-service can work independently.
- Existing HR employee and sensitive-data tables have RLS. Private contact and identity tables are intentionally unavailable through the authenticated Data API pending an audited access service.
- HR tables were empty at the time of the initial audit.
- Existing HR read policy permits group admins or hr_can_access_employee(..., 'read'); this function must be reviewed and revised for the employee self-access case without weakening HR scopes.

## Invitation and registration policies

- Public visitor access does not require an account.
- Investor self-registration creates an unprivileged pending application in investor_applications. RLS limits applicants to their own application and OGH group admins to review. It does not create an investment entitlement, portfolio balance, or trading capability. Verification, approval, due diligence and any required legal checks precede access to restricted investment features.
- Employee accounts are provisioned by the ogh-invite-employee Edge Function. The function requires a confirmed OGH owner/group-admin or scoped HR role, an active employee record, and a matching official work email. No open employee self-registration or OGH membership is created.
- Executive account access is not changed by stakeholder or employee registration.

## Security requirements

- No service-role or secret key in browser code or Git.
- All privileged account provisioning occurs server-side after caller authorization and scope checks.
- RLS is mandatory defense in depth for every exposed user-data table.
- Do not trust raw_user_meta_data or client-submitted role names for authorization.
- Use normalized unique email addresses, verified email status, single-use/expiring invitations and auditable linking.
- Revocation, suspension, separation and account disablement must be enforced on server/database access, not only by hiding UI.
- Avoid broad views; any view exposed to clients must use security_invoker where supported or be placed in a non-exposed schema with explicit grants.

## Delivery sequence

1. Identity and authorization schema design, threat model and policy audit.
2. Public website and curated publishing model.
3. Stakeholder registration, verification, approval and private dashboard.
4. Employee invitation, identity linking and ESS dashboard.
5. Executive integration only where necessary; preserve current executive gate.
6. Security tests, accessibility, responsive checks and deployment review.

## Acceptance tests

- Anonymous visitor cannot query private company, employee, stakeholder, or financial records.
- Stakeholder A cannot read or mutate stakeholder B's profile, portfolio, documents or transactions.
- Pending/unverified stakeholder cannot use restricted investment features.
- Employee A cannot access Employee B's record or any executive route/data.
- Employee account can access its own permitted employee record without OGH membership.
- HR operators can act only within their assigned company/subsidiary/department scope.
- Suspended or separated employees lose ESS access according to policy.
- Investor and employee registration never grants OGH owner/group-admin membership.
- Existing executive owner access and last-owner protections remain unchanged.


## Implementation and live-state notes

- The current OGH Supabase project already records migrations `20261207093125` and `20261207093523`; these changes are present in the database. Keep the migration files in source control for traceability, but do not re-apply them.
- The deployed `ogh-invite-employee` Edge Function is active and requires a valid JWT. Its server-side checks—not page visibility—decide whether an owner or scoped HR officer may issue an invitation.
- A read-only database check found one active parent-level owner membership. The CEO page continues to verify confirmed Auth email, matching OGH profile email, and active parent-level owner membership.
- The website build does not alter memberships, Supabase policies, grants, Edge Functions, or database schema.
- The stakeholder page escapes applicant-supplied text before inserting it into the page, preventing stored application values from being interpreted as HTML.
- GitHub Pages deployment is preview-only. Production OGH remains untouched.
