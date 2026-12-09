# OGH F2_BUSINESS — Subsidiary Business Planning

**Phase:** 2 — Commercial Operations  
**Workstream:** F2_BUSINESS — Operationalise eight subsidiaries  
**Implementation:** Main branch, existing OGH Supabase project  
**Release posture:** CEO workspace connected; all writes remain blocked by the global production-workflow lock.

## Purpose

Provide a controlled planning register for the eight subsidiaries before OGH commits to procurement, asset acquisition, commercial launch or revenue targets. This workstream records proposals and assumptions, not evidence of trading activity.

## Database objects

### `public.ogh_subsidiary_business_plans`

One row per subsidiary business-plan version.

- Company and subsidiary foreign keys; subsidiary/company pair is enforced.
- Positive version number, unique within the subsidiary.
- Status: `draft`, `in_development`, `current`, `superseded`, `archived`.
- Strategic objective, business scope, customer segments, geographic markets, value proposition, operating model, proposed revenue model and assumptions, required capabilities, dependencies, principal risks, regulatory considerations, commercial validation summary, key assumptions, evidence references and notes.
- Optional `supersedes_id` composite self-reference ensures a version can only supersede a plan for the same company and subsidiary.
- A partial unique index allows only one `current` plan per subsidiary.

### `public.ogh_business_plan_offerings`

Proposed products and services attached to a specific plan version.

- Offering type: product or service.
- Description, customer problem, target customer and value proposition.
- Revenue-model classification and pricing assumptions.
- Validation status: not assessed, hypothesis, researching, validated, rejected or withdrawn.
- Evidence references and notes.
- Composite foreign key prevents an offering from being attached to a plan belonging to a different company or subsidiary.

## Security and integrity

- RLS enabled on both tables.
- One group-admin policy per table using `ogh_private.is_group_admin(company_id)` for both visibility and write checks.
- Anonymous access has no table privileges.
- Authenticated access has SELECT, INSERT and UPDATE; DELETE is not granted.
- Updated-at and operational audit triggers are installed on both tables.
- Existing audit and workflow-event mechanisms capture insert/update/delete events. Audit history remains read-only to application users.
- No sample business plans, offerings, revenue values, customers or operating results were seeded.
- Existing Phase 1 subsidiary and operating-profile records were not changed.

## CEO workspace

The CEO Command Centre now contains the F2_BUSINESS planning workspace with:

- Eight-subsidiary selector.
- Versioned business-plan form and plan list.
- Next-draft-version preparation from an existing plan.
- Product/service proposal form linked to a plan version.
- KPIs for subsidiaries, plan versions and proposed offerings.
- Clear distinction between assumptions and actual commercial results.

The form handlers enforce the existing global `OGH_PRODUCTION_WORKFLOWS_ENABLED = false` lock. Save and update requests return without making a database change while that lock remains disabled. This is deliberate; the UI is not permission to begin production commercial activity.

## Verification

The applied migration was checked for:
- Both tables present with RLS enabled.
- One group-admin policy per table.
- Anonymous SELECT denied.
- Authenticated SELECT/INSERT/UPDATE granted.
- Authenticated DELETE denied.
- Both new registers remain empty after implementation.
- No seed data or roadmap completion status changes.

The CI validation and Pages deployment are tracked separately. Device-level acceptance by the user is still required.

## Known boundaries and next work

- F2_BUSINESS is the first Phase 2 foundation, not completion of all seven Phase 2 workstreams.
- No legal incorporation, beneficial ownership, licence or subsidiary ownership is inferred.
- A plan marked current is an internal planning designation, not a board approval or proof of commercial readiness.
- Revenue and pricing assumptions are descriptive text only; they are not accounting actuals or budgets.
- The current UI can prepare a next draft version, but version promotion and supersession remain deliberate, separately reviewed operations.
- Do not enable production writes globally. Any future activation must be separately authorised and tested for the exact workflow.
- Next: complete mobile acceptance, then review commercial model evidence and the requirements for F2_ACCOUNTING and F2_BUDGETS without duplicating Phase 1 finance foundations.
