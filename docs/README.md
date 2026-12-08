# OGH Documentation

These documents were carried forward from the OGH Preview repository as reference material.

## How to interpret these documents

Several files are dated audit snapshots. Their original branch names, pull-request numbers, deployment status and instructions describe the Preview review at the time they were written; they are not proof of current production deployment or a current security certification.

## Supabase boundary for this consolidation

- No Supabase database migration was copied into Main or executed.
- No Supabase Edge Function was copied or deployed.
- No database schema, RLS policy, grant, function, Auth user, storage object or record was changed.
- The SQL file under sql-proposals/ is a review proposal only. It is not an active migration and must not be run without a separately approved database change.

## Portal readiness

The active Main application preserves the four portal access criteria and fail-closed UI gates. Public and Stakeholder data access must not be enabled until publication/entitlement controls and server-enforced policies are independently implemented and tested. The separate portal pages under ../archive/preview-prototypes/ are source-only historical prototypes and are not published by the Main Pages workflow.
