# OGH Phase 3 — Enterprise Operations & Governance Blueprint

**Document status:** Architecture baseline for review; implementation has not started  
**Target branch:** `feature/ogh-enterprise-operations-governance`  
**Production branch:** `main` (unchanged)  
**Supabase:** Existing OGH project (no database changes authorised or performed by this document)  
**Scope:** Holding-company operating model, governance, corporate departments, financial controls, subsidiary management, reporting and delivery sequence.

---

## 1. Purpose and intended outcome

Phase 3 turns the existing OGH digital foundation into a controlled enterprise operating system. It connects governance, departments, finance, projects, risk and subsidiary performance to the CEO Command Centre.

The system must represent verified business activity. It must never fabricate assets, revenue, employees, investment returns, approvals or project progress to make a dashboard appear complete. Empty or unverified values must be displayed as **Not recorded**, **Pending verification** or **Not yet operational**, not as invented figures.

### Phase 3 outcomes

1. A defined holding-company governance and decision model.
2. Controlled departmental workflows with accountable owners and approvers.
3. A traceable financial control model separating holding-company and subsidiary activity.
4. A standard operating model for all eight subsidiaries.
5. A group-wide projects, procurement, risk and compliance register.
6. An executive reporting layer driven by approved source records.
7. A phased implementation plan with security, reconciliation and release gates.

## 2. Existing foundation and constraints

The repository's current application entry point is `index.html`. The four-portal architecture and security documentation already exist under `docs/`. They remain the baseline for identity and access design.

The eight agreed subsidiaries are:

1. OGH Capital Markets
2. OGH Financial Services
3. OGH Healthcare Group
4. OGH Infrastructure
5. OGH Agri Ventures
6. OGH Technologies
7. OGH Energy
8. OGH Media

### Non-negotiable constraints

- Keep the existing Supabase project; do not create a replacement project.
- Do not run SQL, alter RLS, grants, triggers, functions, Auth users, Storage, or production records as part of architecture work.
- Do not change the live `index.html` or merge this branch into `main` until design review, implementation review and acceptance tests are complete.
- Preserve existing CEO owner protections and current HR scope boundaries.
- Never treat portal selection, URL, browser storage, user-editable metadata or a client-side role as authority.
- No service-role key or other privileged secret may appear in browser code or Git.
- Do not represent a subsidiary as operational, licensed, funded or revenue-generating without evidence.
- Do not accept deposits, execute trades, allocate securities, provide regulated financial services or handle regulated healthcare activity through an unlicensed workflow.

## 3. Target operating model

OGH operates as the parent holding company. The parent establishes group strategy, governance standards, capital allocation rules, consolidated reporting and oversight. Each subsidiary is accountable for its own business plan, operational delivery, budget, risks and statutory obligations.

### Group-level functions

| Function | Mandate | Primary accountable role |
|---|---|---|
| Board / governance | Reserved matters, board decisions, oversight and director accountability | Board Chair / Board |
| CEO Office | Strategy execution, executive decisions and group performance | CEO |
| Finance & Treasury | Budget control, accounting oversight, cash planning and consolidation | Group Finance Lead |
| Human Resources | Workforce records, recruitment, employee relations and HR controls | HR Lead |
| Legal & Compliance | Legal register, contracts, filings, licensing and compliance monitoring | Legal / Compliance Lead |
| Risk & Internal Control | Risk register, control testing, incidents and remediation | Risk Lead |
| Procurement & Administration | Supplier onboarding, purchasing controls, records and administration | Operations / Procurement Lead |
| Strategy & Investments | Business cases, investment pipeline, capital allocation recommendations | Strategy / Investment Lead |
| Projects & Performance | Project stage gates, milestones, delivery evidence and KPI reporting | PMO / Portfolio Lead |
| Technology & Information Security | Platform reliability, access governance, data protection and change control | Technology Lead |

These are functional responsibilities, not a declaration that all positions are currently staffed. A person may hold more than one role during the early stage only where conflicts of interest and approval segregation are addressed and documented.

### Subsidiary-level minimum structure

Each subsidiary receives a consistent management record:

- Legal entity identity and registration status.
- Board / director and authorised signatory records.
- Subsidiary lead and delegated authority.
- Approved business plan and strategic objectives.
- Department and workforce plan.
- Budget, funding source and financial reporting period.
- Projects, assets and contractual commitments.
- Risk, compliance and licensing registers.
- Monthly management report and quarterly group review.

The group system should support subsidiary-specific extensions without creating eight incompatible data models.

## 4. Core system modules

### 4.1 Governance and decision management

Capabilities:
- Board and committee register.
- Meeting calendar, agenda and controlled meeting packs.
- Minutes, resolutions and decision register.
- Reserved matters and delegated authority matrix.
- Conflict-of-interest declarations.
- Action owners, due dates and evidence of completion.
- Director and officer register with effective dates.

Workflow:
1. A proposal is submitted with rationale, financial impact, risk assessment and supporting documents.
2. The responsible executive reviews completeness.
3. Legal, Finance, Risk or other control functions provide required review.
4. The correct approving authority decides under the delegated authority matrix.
5. The decision, vote where applicable, conditions and evidence are recorded.
6. Actions are assigned, monitored and closed with evidence.

The system records decisions; it does not replace legally required board procedures or signed resolutions.

### 4.2 Finance and treasury controls

Capabilities:
- Annual and subsidiary budgets.
- Budget versions and approval history.
- Purchase / expenditure requests.
- Commitments and purchase orders.
- Supplier invoices and payment approval records.
- Cash position and cash-flow forecasts.
- Intercompany balances and reconciliations.
- Fixed-asset register and depreciation support.
- Period close checklist and management accounts.
- Group consolidation and eliminations.

Financial control rules:
- Parent and subsidiary books remain distinguishable.
- Every transaction has entity, account/category, period, currency, source document, preparer, approval status and audit history.
- Posted accounting entries are immutable; corrections use reversal or adjustment entries with references.
- Maker-checker approval is required for defined payment and journal thresholds.
- No user approves their own request where segregation is required.
- Budgets, commitments, invoices, payments and actual accounting entries are separate lifecycle states.
- Group consolidation eliminates verified intercompany balances and transactions; it must not simply add all subsidiary totals.
- Dashboard totals must reconcile to approved underlying records and a stated reporting date.

This module is initially a management-control and reporting system. It is not a substitute for a compliant accounting ledger, bank mandate, payment provider, custody system or statutory audit.

### 4.3 Human resources and workforce operations

Capabilities:
- Approved organisation chart and positions.
- Recruitment requisitions and approvals.
- Candidate pipeline with restricted personal data.
- Employee onboarding and offboarding checklists.
- Employment status and contract metadata.
- Leave and attendance workflows, if adopted.
- Training, performance and disciplinary case tracking with strict access controls.
- Payroll-period control and payroll summary access, without exposing unnecessary salary or identity data.
- Employee self-service requests and HR case tracking.

HR data must remain within the existing dedicated HR security model. Sensitive identity documents, private contact details, payroll data and HR case notes must not be exposed through broad employee or manager access. Employee access is limited to permitted self-service fields; HR operator access remains scoped and audited.

### 4.4 Legal, compliance and corporate records

Capabilities:
- Entity and statutory filing calendar.
- Beneficial ownership and director record status.
- Licence and permit register by legal entity and activity.
- Contract register, counterparties, renewal dates and obligations.
- Policy register, owner, version, approval and review date.
- Regulatory correspondence and evidence repository.
- Compliance tasks, exceptions and remediation.
- Legal hold and retention metadata where applicable.

The system must distinguish **not applicable**, **not assessed**, **in progress**, **compliant based on evidence**, **overdue** and **breach / remediation required**. It must not label an entity compliant merely because a checklist has been created.

### 4.5 Projects and portfolio delivery

Use standard stage gates:

1. Idea submitted.
2. Initial screening.
3. Business case and feasibility.
4. Risk, legal and financial review.
5. Approval and funding decision.
6. Planned.
7. In execution.
8. Monitoring / corrective action.
9. Completed and benefits reviewed.
10. Suspended / cancelled (with reason and authority).

Each project must carry an accountable sponsor, delivery lead, owning entity, approved scope, baseline budget, funding source, milestones, dependencies, risks, change requests and evidence. A project cannot be marked approved or funded solely because it appears on a dashboard.

### 4.6 Procurement and supplier management

Capabilities:
- Purchase requisition.
- Budget and authority validation.
- Quotations / tender evidence.
- Conflict-of-interest declaration.
- Supplier due diligence and onboarding.
- Purchase order and contract linkage.
- Goods / services receipt confirmation.
- Invoice matching and payment approval.
- Supplier performance and issue tracking.

Procurement thresholds and tender requirements must be approved in the delegated authority policy before being configured. The application must not invent thresholds.

### 4.7 Risk, controls and internal audit

Capabilities:
- Group and subsidiary risk registers.
- Risk owner, inherent rating, controls and residual rating.
- Control design and operating evidence.
- Incidents, losses and near misses.
- Audit findings and management responses.
- Corrective actions, due dates and escalation.
- Risk acceptance with named approving authority and expiry.
- Group risk dashboard and overdue remediation.

Ratings require an approved methodology. Do not show a calculated risk score until likelihood, impact and scoring rules have been approved.

### 4.8 Strategy, investments and capital allocation

Capabilities:
- Strategic objectives and measurable key results.
- Opportunity pipeline and investment memorandum.
- Due diligence checklist and evidence.
- Capital request and use-of-funds plan.
- Independent finance, legal and risk review.
- Approval record and conditions precedent.
- Post-investment monitoring and exit / review decisions.

The workflow is for internal evaluation and governance. Any offer, solicitation, securities dealing, investment advice, fund management, custody or other regulated activity requires separate legal and regulatory assessment and all applicable authorisations before launch.

### 4.9 Group reporting and CEO Command Centre

The CEO view should be a read model of approved records, not a separate place where figures are manually invented.

Initial executive sections:
- Group overview and entity status.
- Subsidiary performance and reporting completeness.
- Cash and budget position (only from reconciled records).
- Projects and milestone exceptions.
- Workforce and approved headcount.
- Risk and compliance exceptions.
- Board decisions and overdue actions.
- Capital requests and investment pipeline.
- Audit trail and pending approvals.

Every metric must show its source, reporting period, last refresh, entity scope and status (draft, submitted, approved, reconciled). Access is based on server-side permission checks and database policies.

## 5. Roles, separation of duties and approval model

The portal security specification remains authoritative for portal identity boundaries. Phase 3 adds workflow responsibilities within those boundaries; it does not create a shortcut around them.

Proposed functional roles:
- Parent owner / authorised executive.
- Board member (read / approve only within board workflow).
- Group executive.
- Subsidiary executive.
- Department manager.
- Finance preparer and finance approver.
- HR operator (scope-limited).
- Legal / compliance operator (scope-limited).
- Risk / audit operator (scope-limited and independent where required).
- Procurement requester and procurement approver.
- Employee self-service user.
- Approved stakeholder.
- Public visitor.

Role assignment must be recorded server-side with entity / subsidiary / department scope, effective date, expiry or revocation, grantor and audit record. A role is not a job title string in a profile.

### Minimum separation-of-duties controls

- Requester cannot approve their own transaction where dual control applies.
- Supplier creator cannot be sole approver of supplier activation and payment.
- Payment preparation and release are separated according to approved bank mandates.
- Journal preparer and approver are separated for material or sensitive entries.
- HR operators cannot grant themselves elevated HR scope.
- Audit operators should not approve the controls they independently test.
- Subsidiary managers cannot approve parent-level reserved matters.
- No delegated role can create, transfer or remove the parent-level owner.
- Emergency access is time-limited, justified, logged and reviewed.

Exact approval limits remain **to be approved**. Do not hard-code guessed monetary thresholds.

## 6. Data architecture principles

Before designing migrations, inventory and map the current Supabase schema and the existing application queries.

Logical domains (not a proposed instruction to create tables immediately):
- Corporate entities and organisational structure.
- Governance meetings, resolutions and delegated authority.
- Users, memberships and scoped role assignments.
- HR workforce and sensitive HR records.
- Budgets, accounting periods, chart of accounts and journal records.
- Procurement, suppliers, purchase orders and invoices.
- Projects, milestones, budgets and change requests.
- Risks, controls, incidents and audit findings.
- Legal entities, licences, contracts and compliance obligations.
- Investment opportunities, due diligence and capital requests.
- Public and stakeholder publication records.
- Audit events and document metadata.

Design requirements:
- Stable UUID identifiers and foreign-key integrity.
- Explicit legal-entity ownership on business records.
- Effective-dated and revocable access assignments.
- Append-only audit events for sensitive actions.
- Created/updated timestamps and actor attribution.
- Explicit status transitions, not arbitrary client updates.
- RLS and table grants reviewed together.
- Narrow RPC / Edge Function surfaces for privileged workflows.
- Private Storage buckets and scoped signed access for sensitive documents.
- Idempotent migrations with rollback / recovery plans.
- No new exposed tables until access policies and negative tests are defined.

Do not copy the logical domain list into SQL as a single large migration. Each bounded domain needs a schema review, policy map, migration plan, test suite and approval gate.

## 7. Delivery roadmap and dependencies

### Workstream 0 — Baseline and preservation
- Confirm the deployed `main` commit and current Pages workflow.
- Capture the current app and schema inventory.
- Identify existing tables, functions, policies, grants, triggers, Storage buckets and Edge Functions.
- Map every existing UI query to its data source and permission.
- Record known defects and existing acceptance tests.
- Keep Main and Supabase unchanged during discovery.

**Exit gate:** Baseline report reviewed; no unknown production mutation is proposed.

### Workstream 1 — Identity, access and audit foundation
- Reconcile portal architecture documents with current live schema.
- Validate CEO owner lifecycle and last-owner protections.
- Complete stakeholder approval and employee invitation / linking controls.
- Resolve role vocabulary and scope model.
- Define audit events and sensitive-action logging.
- Test all positive and negative portal access cases.

**Exit gate:** Security review signed off; no cross-portal or cross-subsidiary data access in negative tests.

### Workstream 2 — Governance and organisational master data
- Approve group structure and entity register.
- Approve delegated authority and reserved matters.
- Implement board / resolution / action register in a reviewed sequence.
- Configure department and subsidiary ownership.
- Verify audit trail and approval transitions.

**Exit gate:** Governance workflow tested from submission through approval, action and closure.

### Workstream 3 — Finance controls
- Approve chart-of-accounts ownership and reporting basis with an accountant.
- Define entity-level budgets, periods, currencies and approval matrix.
- Implement requisition, commitment, invoice and payment-status controls.
- Implement journal / adjustment controls and reconciliation workflow.
- Validate consolidated reporting and intercompany elimination.

**Exit gate:** Sample transactions reconcile end-to-end; no invented balances; maker-checker controls pass.

### Workstream 4 — Projects, procurement, risk and compliance
- Implement stage-gated project lifecycle.
- Implement supplier and procurement controls.
- Implement risk / control / incident register.
- Implement legal and regulatory obligations calendar.
- Verify subsidiary scoping and overdue escalation.

**Exit gate:** Each workflow has named owners, authorised transitions, evidence and audit history.

### Workstream 5 — Subsidiary operating packs
- Create one standard subsidiary template.
- Populate only verified entity details and approved plans.
- Complete business cases and regulatory assessment for launch candidates.
- Rank launch candidates by capital, licensing, management readiness and commercial validation.
- Approve each subsidiary's first-year objectives and budget.

**Exit gate:** No subsidiary is marked operational until its legal, funding, leadership and operating prerequisites are evidenced.

### Workstream 6 — Executive reporting and controlled release
- Build group read models from approved source data.
- Add reporting freshness and reconciliation status.
- Test role-specific dashboards and mobile usability.
- Conduct security, accessibility, regression and recovery tests.
- Release through a reviewed pull request and controlled deployment.

**Exit gate:** All critical tests pass; deployment and rollback are verified; CEO approves release.

## 8. First implementation priority

Do not start with every module at once. The first build should be a narrow, end-to-end **Governance & Operations Control Centre** containing:

1. Group and subsidiary register (verified entity data only).
2. Department and accountable-owner register.
3. Delegated authority and approval workflow.
4. Board / executive decision register.
5. Action tracker with due dates and evidence.
6. Group risk and compliance issue register.
7. CEO summary showing actual record status and exceptions.

Finance ledger functionality follows after accounting design and reconciliation requirements are approved. This order establishes authority, ownership and traceability before financial automation is introduced.

## 9. Acceptance and quality gates

A module is not complete until all relevant criteria pass:

- Correct authorised user can perform the intended action.
- Unauthorised user is denied by the server/database, including direct API attempts.
- Users cannot cross entity, subsidiary or department boundaries.
- Approval transitions enforce the delegated authority matrix.
- Sensitive changes create attributable audit events.
- Revocation and expiry take effect without relying on a fresh UI build.
- Duplicate submissions are safely handled.
- Failed operations do not leave partial or inconsistent records.
- Mobile layout is usable at narrow viewport widths.
- Data totals reconcile to their underlying records and reporting period.
- Empty / stale / draft / unverified information is clearly labelled.
- Backup, restore and rollback procedures are documented for schema changes.

## 10. Decisions required before implementation

These decisions must be explicitly approved rather than assumed:

1. Legal entity register: which entities are incorporated, their exact registered names and current status.
2. Governance: actual directors, board / committee structure and reserved matters.
3. Delegated authority: approval roles and monetary thresholds.
4. Finance: accounting basis, financial year, currencies, chart of accounts and reporting conventions.
5. Subsidiary sequencing: which business is the first operational launch candidate and why.
6. Workforce: approved positions, reporting lines and initial staffing plan.
7. Compliance: regulated activities contemplated by each subsidiary and required licences.
8. Data retention: approved retention, privacy and document access rules.

## 11. Current implementation status

| Item | Status |
|---|---|
| Existing OGH Main repository identified | Confirmed |
| Existing four-portal architecture documentation | Present in repository |
| Existing portal security specification | Present in repository; requires live-state revalidation |
| Phase 3 enterprise operating blueprint | This document |
| Main application modified | No |
| Supabase schema / policies modified | No |
| New SQL executed | No |
| Operational financial records created | No |
| Subsidiary launch readiness certified | No |

**This blueprint is an implementation plan, not evidence that OGH is already legally, financially or operationally ready.**
