# OGH F2_PROCUREMENT — Procurement and Contract Management

## Scope

This release establishes the database and CEO workspace foundation for supplier management, procurement requests, request specifications, supplier quotations, purchase orders, order lines and contract records.

It is a development register. It does not establish that OGH has sourced from a supplier, made a purchase, issued an order, received goods, paid an invoice or executed a contract.

## Database registers

1. `ogh_suppliers` — supplier identity, contact details, due-diligence status, risk rating, evidence references and lifecycle status.
2. `ogh_procurement_requests` — group/subsidiary request, department, budget reference, need, justification, priority, procurement method, estimated amount and status.
3. `ogh_procurement_request_lines` — requested items, specifications, quantities and estimated unit costs.
4. `ogh_supplier_quotes` — supplier quotations linked to a request, quoted amount/currency, validity, delivery/payment terms, comparison notes and selection rationale.
5. `ogh_purchase_orders` — purchase-order record linked to a supplier and, where applicable, a request and selected quotation.
6. `ogh_purchase_order_lines` — ordered items, quantities, unit prices and generated line totals.
7. `ogh_contracts` — supplier agreements, scope, value, effective/expiry/renewal dates, notice period, obligations, performance/termination terms and evidence references.

Composite foreign keys enforce company scope. Purchase orders cannot select a quotation for a different supplier or request. Contracts cannot link to a purchase order for a different supplier.

## CEO workspace

The CEO Command Centre includes Procurement & Contract Management with:
- Supplier register and due-diligence status.
- Procurement request register and requested-item specifications.
- Supplier quotation register and comparison rationale.
- Purchase-order register and order lines.
- Contract register and expiry/renewal details.
- Counts and explicit empty states.

The workspace is read-only while the global development write lock remains active. The forms are present for interface review, but their submit handlers do not persist records.

## Security

All seven tables:
- Have RLS enabled.
- Have one group-administrator policy using `ogh_private.is_group_admin(company_id)`.
- Revoke all table privileges from `anon`.
- Grant authenticated SELECT, INSERT and UPDATE only.
- Do not grant authenticated DELETE.
- Have updated-at and operational audit triggers.
- Are company-scoped and indexed for common register filters.

No service-role or secret key is used in the browser. No Data API exposure settings were changed. Supabase's current API model requires both explicit table grants and RLS policies; grants alone do not authorize rows.

## Data integrity and limitations

- No supplier, procurement request, quotation, purchase order, purchase-order line or contract records were seeded.
- No supplier due diligence is represented as complete.
- A status value such as approved, issued, executed or active must only be entered when supported by the actual decision or signed evidence.
- Quotation comparison currently stores header-level totals and narrative comparison notes; line-by-line quotation comparison is not implemented.
- Goods receipt, invoice matching, payment execution, supplier scoring automation, tender evaluation scoring, contract obligation alerts and budget encumbrance accounting are not implemented.
- Purchase-order and contract values are registers, not posted accounting transactions.
- This foundation does not determine Kenyan procurement law applicability or substitute for legal/procurement review.

## Verification

- Seven tables created successfully.
- RLS enabled on all seven.
- Anonymous SELECT denied on all seven.
- Authenticated SELECT/INSERT/UPDATE granted; DELETE denied.
- Company-scoped group-admin policies and audit/update triggers installed.
- No records seeded.
- Global `OGH_PRODUCTION_WORKFLOWS_ENABLED` remains false.
- CEO workspace loads registers from the signed-in CEO session; actual browser/device acceptance remains pending.
