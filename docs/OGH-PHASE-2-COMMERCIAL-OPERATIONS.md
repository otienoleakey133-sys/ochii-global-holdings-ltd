# OGH Phase 2 — Commercial Operations

**Roadmap:** Original four-phase corporate roadmap dated 9 December 2026  
**Phase:** 2 — Commercial Operations  
**Objective:** Build operating subsidiaries, productive assets, revenue, accounting discipline and a verifiable business track record.  
**Implementation branch:** `main`  
**Supabase:** Existing OGH project only  
**Release posture:** Development foundations only; production workflows remain disabled.

---

## 1. Phase 2 workstreams

The seven Phase 2 workstreams are retained exactly as recorded in the OGH corporate roadmap.

| Code | Workstream | Priority | Accountable function |
|---|---|---|---|
| `F2_BUSINESS` | Operationalise eight subsidiaries | Critical | Subsidiary Leadership |
| `F2_ACCOUNTING` | Accounting systems and financial statements | Critical | Finance |
| `F2_BUDGETS` | Subsidiary budgets and performance management | Critical | Finance |
| `F2_PROCUREMENT` | Procurement and contract management | High | Procurement & Legal |
| `F2_ASSETS` | Acquire productive assets | High | Operations & Investment |
| `F2_GROUP_REPORTING` | Consolidated group performance reporting | High | Finance |
| `F2_TRACK_RECORD` | Demonstrable business track record | Critical | Finance & Operations |

The workstream descriptions and statuses remain sourced from the live roadmap records. No workstream is marked complete by this architecture document.

## 2. Delivery sequence and dependencies

### Step 1 — F2_BUSINESS: subsidiary business plans and commercial models

Establish a consistent planning record for each of the eight subsidiaries. The first release should capture:

- Strategic business objective and defined business scope.
- Products and services proposed for development.
- Target customer segments and geographic markets.
- Proposed revenue model and pricing assumptions, clearly labelled as proposals.
- Operating capabilities, technology, people and infrastructure required.
- Key dependencies, material risks and regulatory/licensing considerations.
- Commercial validation evidence, assumptions, owner and review status.
- Version history and links to supporting evidence.

This is a planning and design register. A proposed product, service or revenue model is not evidence that it is launched, licensed, available to customers or generating revenue.

### Step 2 — F2_ACCOUNTING: operational accounting controls

Build on the existing Phase 1 accounting foundation. Reconcile the existing finance workspace and schema before adding anything new. Define entity-level source records, transaction classifications, supporting documents, accounting periods, journal workflow, adjustments, and financial-statement preparation.

Currency, fiscal year, accounting basis and consolidation treatment must remain unset until supported by an authorised decision and appropriate accounting advice. Do not seed sample transactions or balances as actuals.

### Step 3 — F2_BUDGETS: budgets and performance management

Create controlled budget versions by legal entity and reporting period, with assumptions, revenue and expense categories, funding source, approval status and variance reporting. Budget, commitment, invoice, payment and posted accounting actuals must remain distinct.

No monetary approval threshold may be invented. Budgets remain proposed until an authorised decision and supporting evidence exist.

### Step 4 — F2_PROCUREMENT: suppliers, procurement and contracts

Establish supplier due-diligence records, purchase requests, quotation/tender evidence, conflict declarations, contract metadata, purchase orders, receipt confirmation and invoice matching. Procurement thresholds and approval rules must come from an approved authority framework; no guessed thresholds.

### Step 5 — F2_ASSETS: productive asset register and lifecycle

Build an asset register with ownership/holding entity, asset class, description, location, acquisition source, acquisition and commissioning dates, cost and valuation basis, custody/responsibility, condition, maintenance, insurance, supporting evidence and disposal history. Acquisition status must distinguish proposed, approved, ordered, received, commissioned, impaired and disposed. Never present a planned asset as owned or acquired.

### Step 6 — F2_GROUP_REPORTING: consolidated management reporting

Produce group and subsidiary reports only from approved and reconciled source records. Show reporting period, entity scope, currency, data freshness, reconciliation status and source lineage. Intercompany balances and transactions require reconciliation and appropriate elimination; subsidiary totals must not simply be added together.

### Step 7 — F2_TRACK_RECORD: verifiable operating history

Build an evidence-backed history of projects, contracts, assets, customer activity, revenue, costs and financial performance. Distinguish proposed, contracted, delivered, invoiced, collected, recognised and reconciled states. The dashboard must not create or imply a trading history where none exists.

## 3. First implementation boundary — F2_BUSINESS

F2_BUSINESS is the first build because each subsidiary needs a defined commercial purpose and operating model before asset acquisition, procurement commitments or performance targets can be designed responsibly.

The first technical design should assess whether the existing `ogh_subsidiary_operating_profiles` table can be linked to a dedicated business-plan version register, rather than overloading the operating-profile record. Products/services, revenue-model assumptions and capability requirements should be separately modelled where they need independent status, evidence or version history.

Before any migration is applied, the implementation review must specify:

1. Table ownership and company/subsidiary foreign-key integrity.
2. RLS policies and grants for the existing CEO owner access model.
3. Immutable audit-event coverage and correction history.
4. Status transitions and evidence requirements.
5. Negative access tests, including anonymous and cross-company access.
6. UI behavior while `OGH_PRODUCTION_WORKFLOWS_ENABLED = false`.
7. Rollback and recovery approach.

The implementation must support the user's single-operator development model. Do not add artificial multi-person approvals or require another employee to create, review or approve development records. Keep immutable audit history read-only.

## 4. Existing foundations to reuse

- Existing eight subsidiary records and the subsidiary operating-profile structure.
- Existing `projects` register for project-level records, after its present fields and access policies are reviewed.
- Existing finance settings, accounting policies, periods, accounts, consolidation scope, journal entries and journal lines.
- Existing corporate roadmap and evidence registers.
- Existing CEO session and server-enforced RLS access controls.

Do not create duplicate project, finance or subsidiary registers without demonstrating a gap in the current schema.

## 5. Legal, regulatory and commercial safeguards

- Phase 1 legal incorporation and ownership evidence remains outstanding. Phase 2 planning can proceed, but no unverified legal identity, shareholding, licence or ownership percentage may be asserted.
- A subsidiary's presence in the internal registry does not prove incorporation, ownership, licensing or operational readiness.
- Regulated activities—including securities dealing, investment management, financial services, healthcare activity and other regulated services—must remain outside live workflows until the applicable legal and regulatory requirements and authorisations are independently confirmed.
- No deposits, trades, securities allocations, customer funds handling, payment execution or regulated customer service may be activated through this development platform.
- Never fabricate suppliers, contracts, customers, assets, revenue, expenses, employees, budgets, approvals or operating results.

## 6. Release and acceptance gates

Each workstream must pass its own design review, implementation review, security tests, data-integrity tests, mobile acceptance and deployment verification.

The source-code deployment, database migration, automated test result and user's on-device acceptance are separate checkpoints. A successful deployment does not by itself make a workstream complete.

The global production-workflow switch must remain `false`. A workflow may be enabled only after a separate, explicit approval for that specific workflow.

## 7. Phase 1 dependency status

Phase 1 technical foundations and CEO workspaces have been developed. Legal incorporation and ownership records still require genuine source documents, including the incorporation certificate when available. Those evidence gaps remain visible and must not be marked complete merely because the relevant registers and interfaces exist.
