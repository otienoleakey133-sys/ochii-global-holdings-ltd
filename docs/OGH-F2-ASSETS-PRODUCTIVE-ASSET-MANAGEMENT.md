# OGH F2_ASSETS — Productive Asset Management

## Scope

This release establishes the asset register, asset movement/custody history and maintenance planning registers in the existing OGH Supabase project, with a CEO Command Centre workspace.

The registers are designed for productive assets across the holding company and its subsidiaries. They distinguish proposed/ordered assets from assets in service and capture acquisition, ownership, location, custodian, condition and evidence information.

## Database registers

1. `ogh_assets` — asset identity/code, category, subsidiary/department, supplier and purchase-order references, acquisition type/date/cost/currency, useful life, residual value, depreciation method, lifecycle status, condition, location, custodian, ownership status, warranty, insurance and evidence.
2. `ogh_asset_movements` — append-only history of location, custodian, subsidiary, department, condition, status and ownership movements, with effective date, reason, authorisation and evidence.
3. `ogh_asset_maintenance` — preventive/corrective maintenance, inspection, calibration and upgrade plans, status, dates, supplier, estimated/actual costs, work order and evidence.

Company-scoped foreign keys constrain subsidiary/department/supplier and procurement-order relationships to the same company. If a purchase order is linked to an asset, its supplier reference must also match.

## CEO workspace

The CEO Command Centre menu includes Productive Asset Management with:
- Asset register and acquisition/ownership detail.
- Movements and custody history.
- Maintenance planning and history.
- Counts for registered assets, recorded acquisition cost, in-service assets, open maintenance plans and movement records.
- Explicit empty states and evidence boundaries.

The interface uses the existing navy/gold workspace style and mobile-responsive form layout. The forms are currently non-persisting because the global production write lock remains disabled.

## Security

All three tables:
- Have RLS enabled.
- Use a group-administrator policy based on `ogh_private.is_group_admin(company_id)`.
- Revoke all privileges from `anon`.
- Grant authenticated SELECT, INSERT and UPDATE initially; authenticated UPDATE and DELETE are explicitly revoked from `ogh_asset_movements` to preserve movement history as append-only.
- Have operational audit triggers.
- Have update timestamp triggers on mutable asset and maintenance master records.

No service-role/secret key is used in the browser. No Data API exposure configuration was changed.

## Accounting and legal boundaries

- No asset records, purchase costs, acquisitions, title/ownership records or maintenance activities were seeded.
- An asset register record is not proof of legal title, possession, acquisition, payment or operational use.
- Acquisition cost and depreciation method are register fields only; no depreciation, impairment, disposal gain/loss, revaluation or accounting journal is calculated or posted.
- Asset disposals and write-offs are represented as status classifications only; a controlled disposal workflow, approvals, proceeds, supporting documents and accounting treatment are not implemented.
- Asset insurance, warranties and title references are captured as evidence fields; this does not verify cover or legal ownership.
- No asset valuation, useful-life assumption or depreciation policy is inferred.

## Verification

- Three asset tables created.
- RLS enabled with company group-administrator policies.
- Anonymous SELECT denied.
- Authenticated SELECT/INSERT available; asset and maintenance UPDATE available; movement UPDATE and DELETE denied.
- No asset, movement or maintenance records seeded.
- Global `OGH_PRODUCTION_WORKFLOWS_ENABLED` remains false.
- Automated HTML/JavaScript validation and GitHub Pages deployment are tracked separately; Android acceptance remains pending.
