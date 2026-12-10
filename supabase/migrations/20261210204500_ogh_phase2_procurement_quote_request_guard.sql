alter table public.ogh_purchase_orders
  add constraint ogh_purchase_orders_quote_requires_request_ck
  check (selected_quote_id is null or request_id is not null);