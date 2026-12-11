# OGH Entity-by-Entity Ownership Evidence Checklist — Working Draft

**Status:** Planning checklist only; not a document register, upload workflow or verification.  
**Scope:** CEO Finance → Group Finance & Accounting → Group Scope.  
**Database impact:** None. No records, schema, RLS, grants, triggers or production settings changed.

## Entity coverage

The checklist is generated from the existing eight subsidiary directory records and includes a separate parent-company row. The directory status is not evidence of legal existence or ownership.

## Documents to collect for each legal entity

1. Certificate of incorporation — establishes legal existence and registered identity.
2. Current official registry extract / company search — establishes current registered particulars and status.
3. Register of members / shareholders — establishes registered legal ownership.
4. Share certificates and allotment / transfer records — establish issued shares, classes and changes over time.
5. Articles of association and shareholder agreements — establish voting rights, governance arrangements and reserved matters.
6. Beneficial ownership records — establish ultimate beneficial ownership and relevant control interests.
7. Board rights and control documents — establish appointment rights and decision-making authority.

## Current data-model limitation

The existing `ogh_corporate_evidence` table has a `company_id` and optional `workstream_id` / `milestone_id`, but no `subsidiary_id` or other entity-scope field. Its existing records are therefore parent-company-scoped and cannot reliably identify which subsidiary a document belongs to. Existing share-capital and shareholder tables also require a separate schema review before being treated as subsidiary-level records.

The UI checklist is deliberately non-persistent and marks all documents **Not provided**. It does not upload, store, approve or verify evidence. Do not add subsidiary evidence to the parent-level table with a free-text label as a workaround; that would create weak entity attribution and reporting ambiguity.

## Required future design before data entry is enabled

- Define an entity registry that distinguishes parent legal entity and each subsidiary legal entity, including jurisdiction and official registration identifier.
- Define entity-level evidence relationships, document types, issue/effective dates, expiry or supersession, external reference or secure storage path, review status and audit metadata.
- Define storage access policies and RLS so only the authorised OGH operator can access restricted corporate documents during the single-operator development stage.
- Define evidence review states separately from mere upload/recording; uploading a document must never automatically mean it is verified.
- Preserve immutable audit history for changes and review decisions.
- Keep global production writes disabled until the user expressly approves a specific production workflow and its security review.

## Current state

No ownership documents have been supplied or recorded through this checklist. Ownership percentages, control conclusions and consolidation treatments remain unverified / pending determination. The production workflow lock remains `OGH_PRODUCTION_WORKFLOWS_ENABLED = false`.
