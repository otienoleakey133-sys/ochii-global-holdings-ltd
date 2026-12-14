# OGH Subsidiary Governance Register Baseline — 14 December 2026

## Purpose

This change establishes an internal, subsidiary-scoped governance register for all nine OGH subsidiaries. The external subsidiary experience is intentionally concise. Detailed board, committee, appointment, evidence and control records remain available only to authorised management.

## Scope

The baseline covers:

- OGH Agri Ventures
- OGH Capital Markets
- OGH Energy
- OGH Financial Services
- OGH Healthcare Group
- OGH Infrastructure
- OGH Insurance
- OGH Media
- OGH Technologies

## Register state after implementation

| Register | Records | Current state |
|---|---:|---|
| Subsidiary board positions | 36 | Four proposed vacant positions per subsidiary |
| Subsidiary board committees | 27 | Three proposed committees per subsidiary |
| Committee positions | 81 | Nine proposed vacant positions per subsidiary |
| Board members | 0 | No people appointed or entered |
| Committee assignments | 0 | No committee appointments entered |
| Appointment evidence | 0 | No evidence uploaded or referenced |
| Board meetings | 0 | No meetings recorded |
| Board resolutions | 0 | No resolutions recorded |

The four proposed board seats are a chairperson and three director seats. The proposed committees are Audit & Risk; Governance, Ethics & Nominations; and Finance & Investment. These are planning baselines only. Board size, committee structure and mandates must be reviewed against each subsidiary's legal form, sector, regulatory obligations and adopted constitutional documents before formal adoption.

## Database design

The existing group governance registers now support a nullable `subsidiary_id` scope, preserving the ability to hold parent-company records while allowing subsidiary-specific records.

New internal tables:

- `ogh_board_positions` — proposed and appointed subsidiary board seats.
- `ogh_board_committee_positions` — proposed and appointed committee seats.
- `ogh_governance_appointment_evidence` — appointment evidence references and review status.

Existing governance tables extended with subsidiary scope:

- `ogh_board_members`
- `ogh_board_committees`
- `ogh_board_committee_members`
- `ogh_board_meetings`
- `ogh_board_resolutions`

The schema enforces company/subsidiary consistency through composite foreign keys. Committee members and meeting/resolution records cannot be linked across different subsidiaries by accident.

## Appointment integrity

For subsidiary-level appointments:

- A board member cannot become active without an appointment date and linked appointment evidence.
- A board position cannot become filled unless it is approved and linked to a board member and appointment evidence.
- A committee cannot become active without linked, accepted committee-approval evidence.
- A committee position cannot become filled unless its committee is active and it is linked to an active board member and accepted appointment evidence.
- A subsidiary committee assignment must belong to an active committee, use an active board member and carry accepted appointment evidence.
- Appointment evidence must be in the `accepted` review state before a board member or committee is activated or a seat is filled.
- Board and committee seat records are not deleted through the authenticated application role; positions can be marked abolished or retired so the governance history is preserved.

The evidence table stores a secure storage path or an external evidence reference. This baseline does not create a Storage bucket or expose evidence documents publicly.

## Access controls

- Row-level security is enabled on all new tables.
- Governance data is restricted to parent-level owners/group administrators and authorised subsidiary administrators.
- Ordinary employee memberships do not grant access to board, committee or appointment registers.
- Anonymous users have no SELECT privilege on the governance tables.
- The appointment-evidence table does not grant authenticated DELETE privilege.
- Existing membership governance triggers, parent-owner protections and private helper functions were preserved.

The new governance authorization policies use the existing `ogh_private.is_group_admin` and `ogh_private.can_manage_unit` functions. The latter grants subsidiary governance access to the active subsidiary administrator role, not ordinary staff or manager memberships.

## User experience

The subsidiary workspace is being simplified to five clear sections:

1. Overview
2. Operations
3. People
4. Finance & Assets
5. Governance

Ordinary employees see the operational sections relevant to their assigned subsidiary. Finance and governance remain hidden from ordinary employee accounts. The Governance section and detailed corporate framework are available only to authorised management. The subsidiary directory continues to scope employee accounts to their single active subsidiary.

The group operations completeness check now expects all nine subsidiaries, including OGH Insurance.

## Supabase migration records

The following migrations were applied to the OGH Supabase project:

- `subsidiary_governance_registers_and_appointment_controls`
- `governance_appointment_evidence_and_integrity_controls`
- `governance_register_foreign_key_indexes`
- `preserve_governance_position_history`
- `require_approved_committees_and_active_board_members`

## Outstanding implementation and verification

This baseline establishes the data model, access boundary and management summary. The next internal workflow increment should add controlled management forms for:

- recording appointment evidence;
- reviewing and accepting/rejecting evidence;
- registering proposed board members;
- filling approved board positions;
- activating approved committees; and
- assigning board members to committee seats.

No person should be entered as a director or committee member until their identity, authority and appointment evidence are supplied and verified. Public and stakeholder publication should use a separate approved-information layer, not direct access to these internal registers.

Browser-based role testing and mobile visual verification remain required before treating the front-end changes as fully accepted.
