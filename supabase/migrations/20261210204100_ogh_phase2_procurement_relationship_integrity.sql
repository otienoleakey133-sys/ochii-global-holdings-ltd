-- Tighten procurement relationships so selected quotations and contracts cannot point to a different supplier/request.
alter table public.ogh_supplier_quotes
  add constraint ogh_supplier_quotes_id_company_supplier_request_uq
  unique(id,company_id,supplier_id,request_id);

alter table public.ogh_purchase_orders
  drop constraint ogh_purchase_orders_quote_fk,
  add constraint ogh_purchase_orders_quote_scope_fk
  foreign key(selected_quote_id,company_id,supplier_id,request_id)
  references public.ogh_supplier_quotes(id,company_id,supplier_id,request_id)
  on delete restrict,
  add constraint ogh_purchase_orders_id_company_supplier_uq
  unique(id,company_id,supplier_id);

alter table public.ogh_contracts
  drop constraint ogh_contracts_po_fk,
  add constraint ogh_contracts_po_supplier_fk
  foreign key(purchase_order_id,company_id,supplier_id)
  references public.ogh_purchase_orders(id,company_id,supplier_id)
  on delete restrict;
