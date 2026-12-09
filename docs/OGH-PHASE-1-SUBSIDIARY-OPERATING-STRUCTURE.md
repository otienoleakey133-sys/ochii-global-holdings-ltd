# Phase 1 — Subsidiary Operating Structure

**Programme:** OGH Corporate Development Workflow dated 9 December 2026  
**Phase:** 1 — Corporate Foundation  
**Workstream:** F1_STRUCTURE — Subsidiary operating structure  
**Implementation status:** Backend foundation applied and tracked on `main`; authenticated-owner transaction test passed; CEO interface and device acceptance pending.

## Existing structure confirmed

The OGH company record exists separately from its eight subsidiary records. The subsidiary register contains:

1. OGH Agri Ventures
2. OGH Capital Markets
3. OGH Energy
4. OGH Financial Services
5. OGH Healthcare Group
6. OGH Infrastructure
7. OGH Media
8. OGH Technologies

The subsidiary records were not renamed, reclassified or assigned new operating statuses. The current database marks them `active`; that database value is preserved and must not be interpreted as independent evidence that a subsidiary is legally incorporated or commercially operating.

The department register was empty at implementation time. No department names, department heads, reporting lines, locations or operating mandates were invented.

## Backend changes

### Department register strengthened

Added nullable `department_code` and `function_category` fields plus `display_order`. Added code-format and category checks, non-negative display ordering, company-scoped code uniqueness, department-head and subsidiary indexes, and a composite foreign key that ensures a subsidiary department belongs to the same OGH company as its subsidiary reference.

Existing department rows, RLS policies, access rules, timestamps and audit triggers were preserved.

### Subsidiary operating profiles

Added `ogh_subsidiary_operating_profiles`, with at most one profile per subsidiary. It can hold:

- Strategic mandate and business scope
- Operating model and target markets
- Key functions and regulatory considerations
- Reporting relationship and operational dependencies
- Operating stage: not assessed, design, setup, pilot, operating or paused
- Notes and record metadata

The default operating stage is `not_assessed`. The profile table is company-scoped and tied to the subsidiary through a composite subsidiary/company foreign key.

## Security and audit

- RLS is enabled on the new profile table.
- Authenticated group administrators are governed by `ogh_private.is_group_admin(company_id)`.
- Anonymous users have no table privileges.
- Authenticated clients can SELECT, INSERT and UPDATE; client DELETE is not granted.
- Profile changes use the existing timestamp and operational audit/event trigger foundations.
- New department and profile foreign-key indexes were added.
- Existing department RLS policies were not weakened.

## Verification performed

- Confirmed eight subsidiary records and zero existing department records before implementation.
- Ran an authenticated-owner transaction that inserted a temporary department and subsidiary operating profile and exercised an update.
- Confirmed the corresponding audit/workflow event capture.
- Rolled the transaction back; no temporary department, profile or audit test records were retained.
- Verified the profile table's RLS, one owner-scoped policy, authenticated SELECT/INSERT/UPDATE grants, no authenticated DELETE grant and no anonymous SELECT/INSERT grants.
- Verified the new department/subsidiary composite foreign key and code uniqueness indexes.
- Added a covering index for the subsidiary/company profile foreign key after the performance advisor identified the missing index.

## Safeguards and outstanding work

- No operating profiles or departments were seeded.
- No legal-entity status, ownership percentage, operating location, director, manager, employee or regulatory licence was assumed.
- No subsidiary status was changed.
- No second approver or employee registration requirement was introduced.
- No production workflow switch was enabled.
- The CEO interface still needs to be built and tested against the live owner session and on mobile.
- Department standardisation versus subsidiary-specific department design remains a business-structure decision; the database supports both without pre-populating either.

## Next step

Build the CEO Subsidiary & Department Structure workspace, showing all eight subsidiaries, their operating-profile completeness and department registers, with safe create/edit actions behind the existing production-workflow lock. Then test access, audit capture, cross-company integrity and Android layout before accepting F1_STRUCTURE.
