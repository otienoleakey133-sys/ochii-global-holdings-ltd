# OGH Corporate Architecture & Simplification Audit
**Audit date:** 14 December 2026  
**Repository:** `otienoleakey133-sys/ochii-global-holdings-ltd`  
**Application entry point reviewed:** `index.html`  
**Supabase project:** OGH production project (reference held in project configuration)

## 1. Purpose and scope
This is a read-only first-pass architecture audit to establish a verified baseline before simplifying the OGH experience or adding further features. The audit inspected the current GitHub application entry point and live Supabase metadata, record counts, RLS flags, policies, table grants, public functions, triggers and Supabase security/performance advisor output.

**No application code, database schema, records, permissions, secrets or deployment settings were changed during this audit.** This is not yet a complete source-code, penetration, workflow or legal/regulatory audit.

## 2. Executive findings
1. OGH has a substantial existing technical foundation. The database contains 69 public tables, and RLS is enabled on all 69.
2. The current application is a large single HTML entry point (approximately 644 KB), with one large style block and four script tags. This increases maintenance and regression risk; it does not justify a wholesale rewrite.
3. The subsidiary register contains nine records, and the subsidiary framework table contains nine records.
4. Operational data is largely unpopulated: no departments, projects, employees, operating profiles, budgets, assets, enterprise risks or corporate policies were present in the audited tables.
5. There are 86 RLS policies across 59 tables. Ten RLS-enabled tables have no policies. With RLS enabled and no policy, ordinary client access is default-denied; this may be intentional for sensitive or server-only tables and must not be “fixed” by adding broad policies.
6. Supabase Security Advisor also reports leaked-password protection is disabled. This should be reviewed and enabled after confirming the Auth configuration and testing account recovery.
7. Performance Advisor reports missing foreign-key covering indexes and unused indexes. These are review items, not instructions to create or drop indexes blindly.
8. OCHII AI is integrated but cannot complete live model requests until the OpenAI API project has available billing/quota. Its private tables must remain server-side.
9. No anonymous table grants were found in the audited public table-grant inventory. Authenticated users have table grants subject to RLS. These grants and the underlying policy predicates still require role-by-role authorization testing.

## 3. Verified database inventory

### 3.1 Core counts
| Item | Verified count |
|---|---:|
| Public base tables | 69 |
| Tables with RLS enabled | 69 |
| Tables with RLS disabled | 0 |
| RLS policies | 86 |
| Tables with at least one RLS policy | 59 |
| Tables without an RLS policy | 10 |
| Anonymous table-grant rows | 0 |
| Authenticated table-grant rows | 164 |
| Service-role table-grant rows | 6 |

### 3.2 Subsidiary register
The database currently lists these nine subsidiaries with status `active`:
- OGH Agri Ventures
- OGH Capital Markets
- OGH Energy
- OGH Financial Services
- OGH Healthcare Group
- OGH Infrastructure
- OGH Insurance
- OGH Media
- OGH Technologies

An internal database status of active is not evidence of legal incorporation, licensing, regulatory approval or current commercial operations.

### 3.3 Record population snapshot
| Data area | Rows |
|---|---:|
| Subsidiaries | 9 |
| Subsidiary frameworks | 9 |
| Parent companies | 1 |
| Memberships | 1 |
| Departments | 0 |
| Projects | 0 |
| HR employees | 0 |
| Subsidiary operating profiles | 0 |
| Budgets | 0 |
| Assets | 0 |
| Enterprise risks | 0 |
| Corporate policies | 0 |

The nine framework rows need a content and approval-status review before they can be treated as approved operating frameworks.

## 4. Security observations

### Positive controls observed
- RLS is enabled on all 69 public tables.
- No anonymous table grants appeared in the public table-grant inventory.
- Sensitive HR identity/private tables and selected OCHII AI tables have no direct authenticated table grants in the inspected grants.
- Membership governance triggers exist for insert, update and delete.
- Twelve inspected public functions use an explicit `search_path=pg_catalog`.
- The `set_updated_at` function is SECURITY INVOKER.
- Audit triggers exist across a number of HR, governance, finance, procurement and subsidiary tables.

### Items requiring careful review
- Ten tables have RLS enabled but no policies: `hr_employee_identity`, `hr_employee_private`, `hr_sensitive_access_grants`, `ochii_ai_conversations`, `ochii_ai_feedback`, `ochii_ai_messages`, `ochii_ai_settings`, `ochii_ai_sources`, `ochii_ai_updates`, and `ogh_company_governance_locks`. This may be intentional default-deny/server-only design. Do not add policies until the intended access path is established.
- Security Advisor reports leaked-password protection disabled. Review Auth settings and enable it with a controlled sign-in/reset test.
- The existence of policies and RLS does not prove the policies enforce the correct subsidiary boundary. Review every policy predicate and test Public, Stakeholder, Employee, CEO, owner and group-admin access using separate test identities.
- Review SECURITY DEFINER function bodies and EXECUTE grants, particularly authorization helpers and membership governance functions. Explicit search_path is good hardening, but it is not a substitute for validating function logic and who can execute it.
- Confirm that service-role credentials remain exclusively server-side and are never included in the browser bundle.
- Do not grant client access to private OCHII AI tables merely to silence advisor notices.

## 5. Application architecture observations
- The current `index.html` is approximately 644 KB and combines authentication, portal views, dashboards, subsidiary workspaces, HR, finance, governance, reporting, administration and OCHII AI.
- The application contains a number of distinct views and operational areas. The user experience should be simplified by grouping related responsibilities and removing duplicate entry points, not by deleting working business capabilities.
- The existing navy/dark-blue and gold visual identity should be retained, with accessibility and mobile readability tested.
- Public visitors should receive a deliberately small corporate-information experience. Internal operating tools must not appear in the public experience.
- The four access portals remain Public, Stakeholder, Employee and CEO. Their actual data access must be enforced in Supabase and verified independently of front-end visibility.

## 6. Recommended target architecture

### Public experience
Keep the public journey to: Home, About OGH, Our Companies and Contact. Stakeholder access should be a clearly separated authenticated route. Public content must not expose internal controls, employee information, finance, private documents or administrative functions.

### Standard subsidiary workspace
Use the same five plain-language destinations for every subsidiary:
1. Overview — profile, mandate, objectives and verified status.
2. Operations — departments, projects and activities.
3. Finance & Assets — approved budgets, transactions and asset register.
4. People — authorized workforce and responsibilities.
5. Governance & Reports — policies, approvals, risks, compliance and performance reporting.

Sector-specific workflows may appear inside these areas when genuinely required. Avoid creating different navigation systems for each subsidiary.

### Parent-company management
Consolidate parent-level responsibilities into:
- Governance and approvals
- Finance and capital allocation
- People and organization
- Risk and compliance
- Performance and consolidated reporting
- Corporate records and documents

### Access model
- Public: approved public corporate information only.
- Stakeholder: only specifically authorized stakeholder information.
- Employee: only assigned company, subsidiary, department and HR/operational information.
- CEO: authorized group-level oversight and administration, with sensitive actions logged and protected.

## 7. Prioritized implementation plan

### Priority 0 — Security and baseline verification
1. Preserve a known-good source backup and deployment reference.
2. Inspect all RLS policy predicates, table grants, views, RPCs and SECURITY DEFINER functions.
3. Test all four portals with separate identities and negative-access tests.
4. Review leaked-password protection and test sign-in, reset and recovery.
5. Confirm backup and restoration capability before any schema changes.

### Priority 1 — Public and navigation simplification
1. Map every current top-level navigation item and button to its actual destination and purpose.
2. Identify duplicate routes and redundant panels.
3. Approve a simplified navigation map before implementation.
4. Preserve existing modules behind clear groupings; do not delete business functions without an approved replacement.
5. Test mobile and desktop, keyboard focus, readable contrast and all navigation paths.

### Priority 2 — Subsidiary operating foundations
1. Review and approve the nine existing subsidiary frameworks.
2. Create accurate subsidiary operating profiles from approved information.
3. Establish only the departments each subsidiary actually needs.
4. Add real projects with owners, scope, status, dates, milestones and approval records.
5. Populate budgets, assets, workforce and performance only from verified source records.
6. Build one reusable reporting model across all subsidiaries.

### Priority 3 — Parent-company management and records
Complete governance, approvals, financial oversight, HR, risk/compliance, corporate documents and consolidated reporting using existing tables where appropriate. Resolve duplication before creating new tables.

### Priority 4 — OCHII AI
After API billing is available, verify successful Responses API calls, then implement controlled knowledge publishing, portal-aware retrieval, update workflows, usage limits, feedback and monitoring. Keep API credentials and privileged database access server-side.

### Priority 5 — Continuity and expansion
Test backup restoration, account recovery, audit history, documented handover/succession procedures, mobile performance and eventual Android packaging.

## 8. Rules for future development
- No production schema or permission changes without a reviewed purpose, migration/rollback plan and verification query.
- No invented company facts, employees, projects, budgets, assets, performance results or regulatory claims.
- No broad RLS policies to clear warnings.
- No removal of existing working functionality merely to reduce screen count.
- One reusable subsidiary framework; sector-specific differences only where operationally justified.
- Every important action should have an owner, authorization rule, audit trail and clear status.
- Test the four portals and mobile experience after each material release.
- Treat a successful deployment as unverified until the live preview and relevant workflows have been tested.

## 9. Immediate next task
The next implementation task should be a **navigation and workflow map**, not a visual redesign or a new database build. Inventory each visible menu item, view, action and role; classify it as Keep, Merge, Simplify, Restrict or Retire; then obtain approval of the target map before touching production code.

**Audit status:** First-pass read-only baseline completed. Full authorization-policy review, workflow testing, source-level dependency mapping, backup restoration test and end-to-end portal validation remain outstanding.
