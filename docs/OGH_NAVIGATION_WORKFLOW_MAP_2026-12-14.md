# OGH Navigation & Workflow Map
**Prepared:** 14 December 2026  
**Source reviewed:** current default-branch `index.html` (blob `e54dba7e67e923fb8daf9ab7b532bcf7ff58f28c`) and the first-pass Supabase architecture audit.  
**Status:** Proposed information architecture; no production UI, database, permission or deployment changes made.

## 1. Objective
Reduce the number of places a person must look without removing working corporate capabilities. The target is a simple public journey, a predictable employee/stakeholder experience, and a compact CEO control centre. Existing functionality should be grouped behind clear destinations and only retired after its replacement is tested.

## 2. Current navigation inventory

### 2.1 Authentication and portal selection
Current portal choices:
- Public Account — email verification; public-release information only.
- Stakeholder Account — verified email, application and separate OGH approval.
- Employee Account — verified email, completed profile and active membership resolving to exactly one subsidiary; additional permissions for restricted HR data.
- CEO Account — verified email, completed profile and active parent-level owner membership; not self-selectable through public registration.

**Classification: KEEP, clarify.** Portal selection must remain a routing choice, never an authorization grant. The public-facing corporate website should eventually allow browsing without requiring a Public Account. Keep Public Account only if there is a real authenticated public-user service to justify it; otherwise make public browsing anonymous and keep account registration separate.

### 2.2 Authenticated top-level navigation
Current mobile/main navigation:
| Current item | Current destination | Classification | Proposed treatment |
|---|---|---|---|
| Home | `homeView` | KEEP | Group overview and a small set of verified actions/statuses. |
| Assets | `businessesView` | SIMPLIFY / RENAME | Contains subsidiary cards and portfolio expansion, so “Companies” or “Our Companies” is clearer than “Assets”. Asset records belong inside Finance & Assets. |
| Reports | `reportsView` | KEEP / SIMPLIFY | One reporting destination with role-filtered group and subsidiary reports. |
| More | `moreView` | MERGE / SIMPLIFY | Replace the large card directory with a short, grouped “Manage” area. Avoid exposing duplicate routes already available inside a workspace. |

Topbar currently contains brand, Authenticated indicator, OCHII AI launch button and Sign out. **KEEP** the brand and sign-out. Keep the connection/authentication status discreet. Keep OCHII AI in the topbar once the service is operational; until API billing is active, clearly indicate that the assistant is not yet available rather than presenting it as fully operational.

### 2.3 “More Corporate Functions” directory
Current cards and recommended classification:
| Current card | Destination | Classification | Proposed treatment |
|---|---|---|---|
| HR Management | `hrView` | KEEP / RESTRICT | People & Organisation; role-scoped. |
| Departments | `departmentsView` | MERGE | Place under subsidiary Operations / Structure. Do not keep as a separate primary destination if the same register is already inside Structure and subsidiary workspaces. |
| Projects & Operations | `projectsView` | KEEP / MERGE | Projects register under Operations; one canonical register, filtered by group or subsidiary. |
| Trading & Investment | `tradingView` | RESTRICT / SIMPLIFY | Keep only for authorized investment personnel. Current page states no portfolio or trade feed is connected and strategy is under development. Do not imply live trading capability. |
| CEO Command Centre | `ceoOfficeView` | KEEP / RESTRICT | CEO-only executive workspace; consolidate shortcuts and summary views. |
| Governance & Operations | `operationsView` | MERGE / RESTRICT | Group governance and statutory registers should sit under CEO Governance, with only approved public corporate details released publicly. |
| Audit Trail | `auditView` | KEEP / RESTRICT | CEO/audit-authorized read-only function; not a general employee menu item. |
| Documents & Compliance | no active route; informational card | MERGE / DEFER | Do not show as an active tool until a controlled document repository and compliance workflow exist. Include under Governance when implemented. |
| Settings & Security | `settingsView` | KEEP | Personal account settings for all authenticated users; sensitive session/admin controls role-gated. |
| Access & Permissions | `accessView` | KEEP / RESTRICT | CEO/authorized administrator only; keep server-side authorization and membership governance. |

### 2.4 Other current group-level destinations
| Destination | Existing role / behaviour | Classification | Proposed treatment |
|---|---|---|---|
| Leadership Structure (`structureView`) | Parent company, 25 role descriptions and subsidiary cards | SIMPLIFY | Public-facing leadership information only when approved; internal organization charts under People & Organisation. Do not display unappointed roles as current office holders. |
| Projects & Operations (`projectsView`) | Read-only registered project list | KEEP / MERGE | Canonical group project register, filter by subsidiary and status. |
| Reports & Analytics (`reportsView`) | Group and business-unit reporting | KEEP | Single reporting hub with data provenance and “not reported” states. |
| Audit Trail (`auditView`) | Read-only event records | KEEP / RESTRICT | CEO/audit-authorized only; protect sensitive event payloads. |
| HR (`hrView`) | Employee directory, history, reporting, HR roles, work locations and time zones | KEEP / SIMPLIFY / RESTRICT | One People workspace with a compact set of tabs; sensitive identity/private data restricted by HR authorization. |
| Departments (`departmentsView`) | Department registry | MERGE | Move under subsidiary Operations and parent Structure; retain one underlying register. |
| CEO Command Centre (`ceoOfficeView`) | Board, capital, investor relations, listing readiness, roadmap and shortcuts | KEEP / SIMPLIFY / RESTRICT | CEO-only executive overview with a small number of grouped work areas. |
| Governance & Operations (`operationsView`) | Corporate register, board, committees, meetings, resolutions, statutory evidence and ownership records | KEEP / SIMPLIFY / RESTRICT | Group into Governance & Records; avoid duplicating the CEO menu and separate structure views. |
| Trading & Investment (`tradingView`) | Placeholder; no market/portfolio feed | RESTRICT / DEFER | Retain as a planned authorized capability, but hide or label as “Under development” until data, permissions, regulatory controls and feeds are ready. |
| Settings & Security (`settingsView`) | Profile, password, session controls, support | KEEP | Separate personal account controls from CEO administration. |
| Access & Permissions (`accessView`) | Membership assignment and role administration | KEEP / RESTRICT | CEO/authorized admin only; every write must be auditable. |
| OCHII AI (`ochiiAiView`) | Public knowledge-based help centre | KEEP / DEFER LIVE | Keep UI entry point; live model use awaits API billing and successful end-to-end test. |

## 3. Subsidiary workspace inventory

### 3.1 Current sections
Each subsidiary workspace currently includes:
1. Subsidiary Overview and metric cards.
2. OGH Insurance-specific planning workspace (only for Insurance).
3. Corporate Framework (framework record and supplementary sections).
4. Departments register and add-department form.
5. Projects & Operations register and add-project form.
6. Recommended Department Structure (blueprint; not registered departments).
7. Recommended Projects & Initiatives (blueprint; not approved or funded projects).
8. Your OGH Access (personal appointment/workforce view).
9. Investments & Performance (verified financial records only).
10. Help & Support (contact placeholders).

### 3.2 Proposed standard subsidiary navigation
Use the same five destinations for all nine subsidiaries:

| Proposed destination | Existing content to place inside it | Classification |
|---|---|---|
| Overview | Company description, verified status, objectives and a few meaningful KPIs | KEEP / SIMPLIFY |
| Operations | Departments, registered projects, activities, milestones and optional clearly labelled proposals | MERGE |
| Finance & Assets | Budgets, financial records, investment information and asset register when approved/connected | MERGE |
| People | Authorized employee/appointment information; HR details only with separate permissions | MERGE / RESTRICT |
| Governance & Reports | Corporate framework, policies, approvals, risks, compliance, performance reports and support information | MERGE |

### 3.3 Subsidiary-specific treatment
- Keep sector-specific content only where it is genuinely necessary to explain that subsidiary’s mandate, operating model, risk and regulatory dependencies.
- Move long planning blueprints out of the default workspace view. Keep them under a clearly labelled “Development plan” within Operations or Governance, and distinguish recommendation from approved plan, funded project and active operation.
- The Insurance planning workspace is a useful sector-specific example, but it must remain explicitly a planning blueprint. Its own legal and regulatory boundary must not be removed.
- The same standard navigation should apply to Agri Ventures, Capital Markets, Energy, Financial Services, Healthcare Group, Infrastructure, Insurance, Media and Technologies.

## 4. CEO Command Centre inventory
Current CEO navigation contains 20 shortcuts in three groups:
- Corporate Foundation: Board & Committee Governance; Group Finance & Accounting; Budgets & Performance; Governance, Risk & Internal Controls; Subsidiary & Department Structure; Legal, Ownership & Statutory Registers.
- Commercial Operations: Subsidiary Business Planning; Procurement & Contract Management; Productive Asset Management; Group & Subsidiary Budgets; Financial Statements & Reporting; Group Performance & Reporting; Commercial Operations Phase.
- Strategic Roadmap & Listing: Corporate Roadmap — Four Strategic Phases; Phase 1 Corporate Foundation; Phase 2 Commercial Operations; Phase 3 Investment Readiness; Phase 4 Public Listing; Listing Readiness Checklist; Milestones & Evidence.

**Classification: MERGE / SIMPLIFY.** Retain destinations and deep links but group into six CEO responsibilities:
1. Governance & Board
2. Group Structure & Legal Records
3. Finance & Capital
4. Operations, Projects & Procurement
5. Risk, Compliance & Audit
6. Strategy, Performance & Reporting

Do not delete the underlying sections or change the authority of any action. CEO shortcuts are navigation only and do not themselves approve or create records. The CEO overview should show a few high-value verified indicators and clear alerts, not a wall of every register count.

## 5. Priority corrections and inconsistencies
1. **Subsidiary count wording:** the current Executive Hero copy says “One group. Eight business units” while the live subsidiary register contains nine active internal entries. Correct the wording to “Nine subsidiary entities” only after confirming the preferred public wording and legal presentation. Do not infer nine legally incorporated subsidiaries.
2. **Assets label:** current navigation destination shows subsidiary/business-unit cards and expansion, not the asset register. Rename to “Companies” or “Subsidiaries”; assets belong under Finance & Assets.
3. **Public experience:** the current public information centre is inside the authenticated dashboard and the portal chooser presents a Public Account. Design a genuinely public, anonymous corporate information route; do not make ordinary visitors create an account merely to learn about OGH.
4. **Duplicate department entry points:** department information appears in the structure view, group directory and subsidiary workspaces. Keep one source of truth and filtered views.
5. **Blueprint versus actual work:** recommended departments and recommended projects must remain visibly separate from approved database records.
6. **Placeholder modules:** Trading & Investment, Documents & Compliance and some support channels must not look operational before their dependencies exist.
7. **Leadership roles:** role descriptions are not appointments. Show named office holders only after a verified appointment record exists.
8. **CEO quick menu:** keep the 20 deep links but collapse them into six responsibility groups and avoid a second competing navigation system.
9. **Role separation:** public, stakeholder, employee and CEO routes must remain permission-gated in Supabase; visual hiding alone is not sufficient.

## 6. Proposed simplified end-state navigation

### Public website (no account required to browse)
- Home
- About OGH
- Our Companies
- Contact

A separate Stakeholder sign-in/application route is available for people who need authorized stakeholder services. Do not publish internal operating records.

### Authenticated employee / stakeholder / CEO application
- Home
- Companies
- Operations (role-filtered)
- Reports (role-filtered)
- Manage (short grouped list of authorized tools)
- OCHII AI (once operational)
- Account settings / Sign out

The actual destinations shown depend on the user's verified role and subsidiary membership. Stakeholder and employee users must not receive CEO tools.

### Standard subsidiary workspace
- Overview
- Operations
- Finance & Assets
- People
- Governance & Reports

### CEO Manage group
- Governance & Board
- Group Structure & Legal
- Finance & Capital
- Operations & Projects
- Risk & Compliance
- Strategy & Reporting
- Access Administration (separately restricted)

## 7. Implementation order and acceptance tests

### Step 1 — Navigation-only prototype
- Create a backup and work on a separate branch.
- Apply only labels, grouping, route mapping and navigation presentation.
- Preserve every existing view and database function.
- Do not change RLS, grants, authentication or data models.
- Check every link and shortcut against its existing destination.

### Step 2 — Public experience separation
- Build a read-only public route for approved corporate content.
- Test anonymous access and confirm private data is not returned.
- Test stakeholder application flow separately.

### Step 3 — Subsidiary workspace consolidation
- Present the five standard sections as navigation/grouping over existing content.
- Do not create duplicate records or duplicate data tables.
- Verify all nine subsidiaries open the same structure, with sector-specific modules only when applicable.

### Step 4 — Role and responsive validation
Test with separate identities:
- Anonymous visitor
- Public account
- Stakeholder applicant and approved stakeholder
- Employee assigned to one subsidiary
- CEO parent owner

For each identity, test both permitted and forbidden routes and database operations. Test desktop and mobile, direct URL entry, browser refresh, back navigation, keyboard focus, readable contrast and no JavaScript errors.

### Step 5 — Release controls
- Compare the preview with the current production baseline.
- Verify no database schema or permission changes occurred.
- Verify critical flows: sign-in, sign-out, reset, portal selection, company cards, subsidiary opening, project reads, reports, HR authorization, CEO access and OCHII AI unavailable-state messaging.
- Merge to the deployment branch only after acceptance checks pass.

## 8. Explicitly out of scope for this map
This document does not authorize deletion of modules, schema changes, data population, staff creation, project creation, financial transactions, changes to portal permissions, public disclosure of legal status, or deployment of a redesigned production interface.

## 9. Next controlled action
Prepare a branch-based navigation-only prototype implementing the approved labels and grouped navigation while preserving all existing routes. Before merging, provide a change summary and test results. No production changes should be made until the prototype passes the acceptance checks.
