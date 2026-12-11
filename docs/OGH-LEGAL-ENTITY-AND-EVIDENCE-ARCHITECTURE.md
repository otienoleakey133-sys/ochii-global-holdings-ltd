# OGH Legal-Entity and Subsidiary Evidence Architecture — Design Blueprint

**Status:** Design blueprint only; not implemented, not approved for data entry.  
**Scope:** Phase 1 — Corporate Foundation; legal identity, ownership, governance, evidence and consolidation perimeter.  
**Database impact:** None. No schema, RLS policy, grant, trigger, storage bucket, record or production setting changed.

## 1. Why a separate legal-entity model is needed

The existing `public.companies` table represents the parent company. The existing `public.subsidiaries` table contains eight organisational directory entries, but its current fields are only company linkage, code, name, description and application status. An active directory status does not establish incorporation, legal identity, ownership, control or trading activity.

The existing `ogh_corporate_evidence`, `ogh_share_capital_classes`, `ogh_share_capital_events`, `ogh_shareholder_register`, and board governance tables are parent-company scoped. The current evidence table has no subsidiary/entity identifier. The current consolidation scope table does identify a subsidiary directory row, but ownership and control are unverified and there are no scope records.

Current verified counts: 1 parent company; 8 subsidiary directory rows; 0 corporate-evidence rows; 0 consolidation-scope rows; 0 control-assessment rows; 0 share-capital-class rows; and 0 shareholder-register rows.

## 2. Proposed logical model

### A. Legal entity master

Create a legal-entity record only when an actual legal person is supported by authoritative documentation. Each record should include:

- Stable entity ID and parent company relationship.
- Entity type: parent or subsidiary.
- Optional link to the existing subsidiary directory row.
- Full registered legal name and any trading name.
- Jurisdiction of incorporation and registration authority.
- Official registration number, unique within jurisdiction.
- Incorporation/formation date and current legal status.
- Registered office and effective dates.
- Verification status, source reference, and audit timestamps.

The eight directory entries must not be automatically converted into verified legal entities. A subsidiary directory row may remain a proposed business unit until legal existence is evidenced.

### B. Entity-level evidence register

Each evidence record should reference one legal entity, not rely on free-text entity labels. Metadata should include:

- Evidence type, title, issuer, official reference and description.
- Issue date, effective date, expiry date and supersession relationship.
- Private storage object key, original filename, media type, file size and cryptographic hash.
- Collection status and review status as separate concepts.
- Recorder, review basis, reviewer, review timestamp and audit references.

Recommended lifecycle states: Not provided; Uploaded / unreviewed; Under review; Verified against an identified official source; Rejected; Superseded; Expired. Uploading must never automatically mark evidence verified. Verification should record the official source or professional basis checked.

### C. Entity-level ownership and share capital

Share classes, capital events and shareholder holdings must identify the legal entity whose shares are involved. Preserve holder capacity (legal holder versus beneficial interest), share quantity, voting/economic rights, effective dates, transfers, allotments and supporting evidence. Keep separate registers for each legal company. Do not infer share capital, ownership percentages or control from the directory.

### D. Entity-level governance and control

Control assessments should identify the subject legal entity. Board members, committees, meetings, resolutions and appointment rights should identify the legal entity whose governance they concern. Parent governance must not be presented as subsidiary governance. Control conclusions must consider documented substantive rights, relevant activities, decision-making power, exposure to variable returns and the ability to use power to affect returns, as applicable under the reporting framework.

### E. Group consolidation perimeter

The parent reporting entity's consolidation scope should link to the subsidiary legal entity and record treatment, ownership/control basis, effective dates and evidence. Until the legal perimeter and control analysis are documented, the group consolidation method remains `to_be_determined`; no group balances should be represented as consolidated.

## 3. Security architecture requirements

- Keep corporate documents in a private Supabase Storage bucket; no public bucket or permanent public object URL.
- Apply RLS to metadata tables. During single-operator development, restrict access to the authorised parent-level OGH owner using the established private authorization helpers.
- Ensure storage object policies enforce the same company/entity boundary as metadata policies. Do not assume table RLS automatically protects Storage objects.
- Use generated object keys; do not trust user-supplied paths. Validate allowed file types and size, and consider malware scanning before any production upload workflow.
- Use short-lived signed URLs for downloads.
- Preserve immutable audit events for upload, metadata changes, review decisions, replacement, deletion/retention events and sensitive access events where supported.
- Do not add a second-person approval requirement. Keep a single-operator workflow, but record the source and basis for verification.
- Never expose service-role or secret keys in browser code.
- Preserve the existing membership governance, RLS helpers, triggers and audit protections.

## 4. Existing schema areas requiring coordinated review

Before implementation, review all relevant foreign keys, uniqueness constraints, checks, triggers, grants, RLS policies and storage policies for:

- `ogh_corporate_evidence`
- `ogh_consolidation_scope`
- `ogh_control_assessments` and `ogh_internal_controls`
- `ogh_share_capital_classes`
- `ogh_share_capital_events`
- `ogh_shareholder_register`
- `ogh_board_members`
- `ogh_board_committees`
- `ogh_board_committee_members`
- `ogh_board_meetings`
- `ogh_board_resolutions`
- `ogh_listing_requirements` and `ogh_listing_readiness_assessments`

Avoid adding a nullable subsidiary identifier to only one table as a partial workaround. The legal-entity relationship, composite foreign keys, evidence linkage, RLS, Storage access, audit and migration/backfill strategy must be designed as one coherent change.

## 5. Implementation gates

1. Approve the logical data model and entity identity rules.
2. Review the complete proposed SQL migration and rollback/recovery plan.
3. Review RLS, grants, triggers, private Storage policies and audit design.
4. Test access boundaries and prohibited cross-entity references before any production data entry.
5. Obtain explicit approval for the specific schema/security changes.
6. Only then enable a narrowly scoped evidence workflow. The global `OGH_PRODUCTION_WORKFLOWS_ENABLED = false` lock remains in place until separately authorised.

## 6. Current status

This document and its matching CEO Command Centre panel are a design reference only. No legal entity records or evidence records have been inserted. No ownership or consolidation conclusion has been made. No schema, RLS, grants, triggers, Storage configuration or production write setting has been changed.
