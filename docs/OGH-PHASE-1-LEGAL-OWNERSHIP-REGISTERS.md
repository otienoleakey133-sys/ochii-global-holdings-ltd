# Phase 1 — Legal Incorporation and Ownership Registers

**Programme:** OGH Corporate Development Workflow dated 9 December 2026  
**Phase:** 1 — Corporate Foundation  
**Workstreams:** F1_LEGAL — Legal incorporation and statutory records; F1_OWNERSHIP — Holding-company and subsidiary ownership structure  
**Implementation status:** Read-only CEO control-centre enhancement committed to `main`; automated validation and Pages deployment pending; device acceptance pending.

## Objective

Provide a controlled executive view of existing corporate evidence, share-capital classes, capital events and shareholder records. Preserve the distinction between a database entry, a proposed arrangement, an approved action, a registered event and independently verified legal evidence.

## First implementation delivered

The CEO-only Governance & Operations Control Centre now reads the existing registers:

- `ogh_corporate_evidence` — evidence title, type, description, workstream association, external reference and review status.
- `ogh_share_capital_classes` — share class code/name, currency, nominal value, votes per share, status and approval reference.
- `ogh_share_capital_events` — event type, quantity, effective date, status and approval reference.
- `ogh_shareholder_register` — holder name/reference, holder type, holding capacity, shares held, effective period and verification status.

The view uses the existing authenticated CEO session and current row-level security. Database values are escaped before rendering. Empty registers are shown as empty; no sample shareholders, share quantities, founder percentages, incorporation details or legal claims are generated.

## Security and scope

- All four tables have RLS enabled.
- Existing policies restrict authenticated access to group administrators through `ogh_private.is_group_admin(company_id)` for both row visibility and write checks.
- This enhancement adds read queries only. It introduces no INSERT, UPDATE or DELETE client workflow.
- No Supabase schema, policy, grant, function, trigger, Auth account, storage object or production record was changed.
- Evidence storage paths are not exposed in the interface.
- `OGH_PRODUCTION_WORKFLOWS_ENABLED = false` remains mandatory.

## Verified database baseline

Before this enhancement, the following registers contained zero records:

- Corporate evidence: 0
- Share-capital classes: 0
- Share-capital events: 0
- Shareholder register: 0

The existing parent-company and subsidiary registry remains separate from legal incorporation evidence. A company row or an active database status is not proof of registration with the relevant authority.

## Required work before records can be entered or verified

1. Obtain the official certificate of incorporation and confirm the exact registered name, company number, incorporation date, legal form and registered office from the authoritative source.
2. Obtain current statutory filings and company-secretarial records, including the applicable register of members and beneficial ownership information.
3. Confirm the parent company's issued and authorised share capital from constitutional documents and official filings; do not infer these values.
4. Obtain signed subscription/allotment/transfer instruments and board/shareholder resolutions supporting each capital event.
5. Reconcile legal holders and beneficial owners, nominee/custodian capacity, effective dates and documentary verification.
6. Confirm the legal ownership chain for each subsidiary separately; the existence of an OGH subsidiary record does not prove that OGH owns its shares.
7. Design evidence upload, reviewer separation, maker-checker approval, immutable audit events and correction/reversal controls before enabling writes.
8. Have the Kenyan company-secretarial/legal professionals review the statutory requirements and the records before they are marked verified.

## Acceptance criteria

- Every legal assertion is traceable to authoritative evidence and its reference.
- Proposed, approved, registered, rejected and cancelled capital events remain distinguishable.
- Shareholder holdings reconcile to the corresponding share class and effective date.
- Legal holder and beneficial-owner capacity are not conflated.
- Cross-company and non-CEO access is denied by existing RLS.
- Write workflows remain disabled until separately reviewed and expressly approved.
- Mobile rendering is verified on an actual device.

## Deployment and acceptance

Automated source validation and successful Pages publication do not establish the legal accuracy of any company or ownership record. Manual CEO-session and Android acceptance tests remain outstanding.
