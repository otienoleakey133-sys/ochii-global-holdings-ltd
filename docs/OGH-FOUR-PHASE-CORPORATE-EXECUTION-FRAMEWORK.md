# OGH Four-Phase Corporate Execution Framework

## Purpose and status

This document defines the planned execution architecture for the original OGH four-phase corporate roadmap. It complements the existing database phase and workstream records and the CEO Command Centre display.

The framework is a work plan, not proof that OGH has completed any legal, governance, commercial, investment or listing activity. All four phase statuses and all 27 workstream statuses were `not_started` when inspected for this implementation. The roadmap must continue to display live Supabase statuses.

## Phase 1 — Corporate Foundation

**Purpose:** Establish the legal, ownership, governance, financial-control and organisational foundations for the holding company and its eight subsidiaries.

**Workstreams and intended deliverables**

- `F1_LEGAL` — Verified legal identity and statutory records: incorporation records, constitutional documents, registered office, statutory registers, filing calendar and subsidiary legal-status checks.
- `F1_OWNERSHIP` — Reconciled ownership and capital structure: parent/subsidiary ownership chart, legal and beneficial holders, share classes, issued capital and transaction history.
- `F1_BOARD` — Board and committee governance: appointments, committee mandates, reserved matters, delegated authority, meetings and resolutions.
- `F1_FINANCE` — Group accounting and reporting framework: policies, chart of accounts, periods, currency and accounting-basis decisions, consolidation methodology and close controls.
- `F1_POLICIES` — Governance, risk and internal controls: policy register, risk methodology, control catalogue, conflicts process and delegation/escalation framework.
- `F1_STRUCTURE` — Eight subsidiary operating mandates: operating models, target markets, functions, reporting relationships and department structures.

**Phase dependencies:** Official incorporation and constitutional documents; signed ownership/share-capital instruments; qualified Kenyan legal and company-secretarial review where required.

**Exit gate:** Legal identity, ownership, governance authority, finance foundations and subsidiary mandates must be supported by authoritative evidence. Database entries alone are not proof.

## Phase 2 — Commercial Operations

**Purpose:** Convert the corporate structure into genuine, controlled commercial activity, reliable accounting, budgets, productive assets, procurement and a demonstrable track record.

**Workstreams and intended deliverables**

- `F2_BUSINESS` — Commercially actionable subsidiary business plans: current plans, customer/market definitions, product/service catalogues, revenue and delivery models.
- `F2_ACCOUNTING` — Reliable books and financial statements: transaction records, reconciliations, period close, supporting ledgers and financial statements.
- `F2_BUDGETS` — Approved budgets and variance management: group/subsidiary budgets, account-coded lines, cash plans, budget-versus-actual analysis and corrective actions.
- `F2_PROCUREMENT` — Controlled supplier and contract lifecycle: supplier due diligence, requests, quotations, purchase orders, contracts, acceptance and payment controls.
- `F2_ASSETS` — Verified productive-asset lifecycle controls: acquisition, ownership/title, custody, maintenance, movement and disposal controls.
- `F2_GROUP_REPORTING` — Reliable periodic group management reporting: subsidiary packs, consolidation scope, intercompany reconciliation, management commentary and variance/cash reporting.
- `F2_TRACK_RECORD` — Documented operating and financial track record: real customers, contracts, revenue, costs, assets, delivery and financial performance.

**Phase dependencies:** Phase 1 legal and ownership foundations; defined subsidiary mandates; configured accounting policies, periods and controls.

**Exit gate:** Plans and software alone do not establish commercial operations. Require genuine activity, source records, reconciled accounts, budget-versus-actual analysis and a documented track record. Projections are not track-record evidence.

## Phase 3 — Investment Readiness

**Purpose:** Independently assess OGH for external capital raising or a future public-market transaction, preparing credible financial information, advisers, valuation and investor disclosure.

**Workstreams and intended deliverables**

- `F3_IPO_STRATEGY` — Documented IPO feasibility and strategic recommendation: capital needs, use of proceeds, route comparison, timing, dilution and founder-control implications.
- `F3_ADVISERS` — Qualified transaction-adviser team: role matrix, due-diligence plan, credentials/conflict checks, engagement letters and timetable.
- `F3_AUDIT` — Independent audited financial information: audit readiness, independent auditor engagement, audited statements, opinions and remediation of findings.
- `F3_VALUATION` — Independent professional valuation: mandate, methodology, assumptions, sensitivities, limitations and valuation date.
- `F3_IR_OFFICE` — Investor Relations & Capital Markets Office design: mandate, investor enquiries, shareholder communications, disclosure coordination and data governance.
- `F3_SHAREHOLDERS` — Accurate shareholder communications: verified shareholder records, communication protocol, investor materials and meeting/update processes.
- `F3_DISCLOSURE` — Due-diligence and disclosure package: verified business narrative, risk factors, financial/legal/ownership disclosures, use of proceeds and adviser-reviewed draft materials.

**Phase dependencies:** Credible Phase 2 operating and financial track record; verified ownership/statutory records; board-authorised capital strategy and adviser procurement.

**Exit gate:** Investment readiness requires independent audit, legal due diligence, credible valuation, verified ownership and qualified adviser review. A pitch deck or forecast is not sufficient.

## Phase 4 — Public Listing

**Purpose:** Execute a public listing only after selecting a suitable route and satisfying current legal, financial, governance, ownership, regulatory and exchange requirements.

**Workstreams and intended deliverables**

- `F4_SEGMENT` — Verified exchange route and segment choice: current eligibility comparison, segment rationale and obligations map.
- `F4_DD` — Closed legal and financial due diligence: data-room index, diligence reviews, material-issue remediation and disclosure verification.
- `F4_CAPITAL` — Legally effective capital and shareholder actions: capital plan, required amendments, valid approvals and statutory filings.
- `F4_CMA` — Regulatory approval and public-offer execution: applicable applications, offer documents, regulatory responses and closing controls.
- `F4_FLOAT` — Verified public ownership/free-float compliance: public shareholder distribution, eligible holdings, concentration and monitoring.
- `F4_NSE` — Exchange admission and settlement readiness: admission, securities/depository arrangements, registrar, settlement and trading readiness.
- `F4_CONTINUING` — Sustainable listed-company compliance: periodic reporting, continuous disclosure, governance calendar and investor relations.

**Phase dependencies:** Successful Phase 3 readiness assessment; current official CMA, NSE and CDSC requirements confirmed with qualified advisers; valid approvals, audited financials and verified capital structure.

**Exit gate:** No public offer, issuer marketing, exchange admission or trading is implied by the roadmap. Proceed only after applicable requirements and formal approvals are evidenced.

## Evidence and governance rules

- Workstream status is read from Supabase and must not be changed merely because a software workspace or template exists.
- Each deliverable must be supported by dated, attributable evidence and reviewed for authenticity, completeness and relevance.
- Proposed, drafted, submitted, approved, registered, effective and completed states must remain distinct.
- Regulatory and exchange requirements must be checked against current official CMA, NSE and CDSC materials and qualified Kenyan professional advice; this framework intentionally does not hard-code eligibility thresholds that may change.
- No financial amounts, operating performance, share ownership, regulatory approvals or listing eligibility are assumed.
- The CEO Command Centre remains a planning and monitoring tool. Production write workflows remain disabled until separately authorised.
- No new Supabase tables, policies, grants or status changes were introduced by this framework.

## Implementation

The CEO Command Centre now renders the four phase blueprints and expands each existing workstream to show its expected deliverable, outputs, evidence to retain and prerequisites. The four phase shortcuts navigate directly to their respective phase cards. All live phase/workstream statuses, milestone counts, evidence counts and listing assessments continue to come from the existing Supabase records.
