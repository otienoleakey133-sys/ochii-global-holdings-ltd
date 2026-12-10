-- F2_PROCUREMENT: supplier, sourcing, purchasing and contract registers.
-- Foundation only. No suppliers, quotations, orders, contracts or transactions are seeded.

create table public.ogh_suppliers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  supplier_code text not null,
  legal_name text not null,
  trading_name text,
  supplier_type text not null default 'other'
    check (supplier_type in ('company','individual','partnership','public_entity','nonprofit','other')),
  registration_reference text,
  tax_reference text,
  country text,
  contact_name text,
  contact_email text,
  contact_phone text,
  address text,
  due_diligence_status text not null default 'not_started'
    check (due_diligence_status in ('not_started','in_review','verified','rejected','expired')),
  risk_rating text not null default 'not_assessed'
    check (risk_rating in ('not_assessed','low','medium','high','critical')),
  status text not null default 'prospective'
    check (status in ('prospective','active','suspended','inactive','blacklisted')),
  due_diligence_notes text,
  evidence_references text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_suppliers_code_ck check (length(btrim(supplier_code)) between 2 and 60),
  constraint ogh_suppliers_name_ck check (length(btrim(legal_name)) between 2 and 200),
  constraint ogh_suppliers_code_uq unique(company_id,supplier_code),
  constraint ogh_suppliers_id_company_uq unique(id,company_id)
);
create index ogh_suppliers_status_idx on public.ogh_suppliers(company_id,status,due_diligence_status);

create table public.ogh_procurement_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid,
  department_id uuid,
  budget_id uuid,
  request_code text not null,
  title text not null,
  description text,
  business_justification text,
  procurement_method text not null default 'not_determined'
    check (procurement_method in ('competitive_quotes','open_tender','direct_procurement','framework_agreement','other','not_determined')),
  priority text not null default 'normal'
    check (priority in ('low','normal','high','urgent')),
  status text not null default 'draft'
    check (status in ('draft','submitted','under_review','quotation','recommended','approved','rejected','ordered','closed','cancelled')),
  requested_date date not null default current_date,
  required_by date,
  estimated_amount numeric(20,4) check (estimated_amount is null or estimated_amount >= 0),
  currency_code text,
  justification_for_direct_procurement text,
  decision_reference text,
  evidence_references text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_procurement_requests_sub_fk foreign key(subsidiary_id,company_id) references public.subsidiaries(id,company_id) on delete restrict,
  constraint ogh_procurement_requests_dept_fk foreign key(department_id,company_id) references public.departments(id,company_id) on delete restrict,
  constraint ogh_procurement_requests_budget_fk foreign key(budget_id,company_id) references public.ogh_budgets(id,company_id) on delete restrict,
  constraint ogh_procurement_requests_code_ck check(length(btrim(request_code)) between 2 and 60),
  constraint ogh_procurement_requests_title_ck check(length(btrim(title)) between 3 and 200),
  constraint ogh_procurement_requests_code_uq unique(company_id,request_code),
  constraint ogh_procurement_requests_id_company_uq unique(id,company_id)
);
create index ogh_procurement_requests_scope_status_idx on public.ogh_procurement_requests(company_id,subsidiary_id,status);
create index ogh_procurement_requests_department_idx on public.ogh_procurement_requests(company_id,department_id);

create table public.ogh_procurement_request_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  request_id uuid not null,
  line_number integer not null check(line_number > 0),
  item_description text not null,
  specifications text,
  quantity numeric(20,4) not null check(quantity > 0),
  unit_of_measure text,
  estimated_unit_cost numeric(20,4) check(estimated_unit_cost is null or estimated_unit_cost >= 0),
  currency_code text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_procurement_request_lines_request_fk foreign key(request_id,company_id) references public.ogh_procurement_requests(id,company_id) on delete restrict,
  constraint ogh_procurement_request_lines_uq unique(request_id,line_number)
);
create index ogh_procurement_request_lines_company_request_idx on public.ogh_procurement_request_lines(company_id,request_id);

create table public.ogh_supplier_quotes (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  request_id uuid not null,
  supplier_id uuid not null,
  quote_reference text,
  quote_date date,
  valid_until date,
  quoted_amount numeric(20,4) not null check(quoted_amount >= 0),
  currency_code text not null,
  delivery_period text,
  payment_terms text,
  status text not null default 'received'
    check(status in ('received','under_review','selected','not_selected','expired','withdrawn')),
  comparison_notes text,
  selection_rationale text,
  evidence_references text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_supplier_quotes_request_fk foreign key(request_id,company_id) references public.ogh_procurement_requests(id,company_id) on delete restrict,
  constraint ogh_supplier_quotes_supplier_fk foreign key(supplier_id,company_id) references public.ogh_suppliers(id,company_id) on delete restrict,
  constraint ogh_supplier_quotes_id_company_uq unique(id,company_id)
);
create index ogh_supplier_quotes_request_idx on public.ogh_supplier_quotes(company_id,request_id,status);
create index ogh_supplier_quotes_supplier_idx on public.ogh_supplier_quotes(company_id,supplier_id);

create table public.ogh_purchase_orders (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  request_id uuid,
  supplier_id uuid not null,
  selected_quote_id uuid,
  purchase_order_code text not null,
  order_date date,
  expected_delivery_date date,
  status text not null default 'draft'
    check(status in ('draft','issued','acknowledged','partially_received','received','closed','cancelled')),
  order_amount numeric(20,4) not null check(order_amount >= 0),
  currency_code text not null,
  payment_terms text,
  delivery_terms text,
  issued_reference text,
  evidence_references text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_purchase_orders_request_fk foreign key(request_id,company_id) references public.ogh_procurement_requests(id,company_id) on delete restrict,
  constraint ogh_purchase_orders_supplier_fk foreign key(supplier_id,company_id) references public.ogh_suppliers(id,company_id) on delete restrict,
  constraint ogh_purchase_orders_quote_fk foreign key(selected_quote_id,company_id) references public.ogh_supplier_quotes(id,company_id) on delete restrict,
  constraint ogh_purchase_orders_code_ck check(length(btrim(purchase_order_code)) between 2 and 60),
  constraint ogh_purchase_orders_code_uq unique(company_id,purchase_order_code),
  constraint ogh_purchase_orders_id_company_uq unique(id,company_id)
);
create index ogh_purchase_orders_supplier_idx on public.ogh_purchase_orders(company_id,supplier_id,status);
create index ogh_purchase_orders_request_idx on public.ogh_purchase_orders(company_id,request_id);

create table public.ogh_purchase_order_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  purchase_order_id uuid not null,
  line_number integer not null check(line_number > 0),
  item_description text not null,
  quantity numeric(20,4) not null check(quantity > 0),
  unit_of_measure text,
  unit_price numeric(20,4) not null check(unit_price >= 0),
  line_total numeric(20,4) generated always as (round(quantity * unit_price,4)) stored,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_purchase_order_lines_order_fk foreign key(purchase_order_id,company_id) references public.ogh_purchase_orders(id,company_id) on delete restrict,
  constraint ogh_purchase_order_lines_uq unique(purchase_order_id,line_number)
);
create index ogh_purchase_order_lines_company_order_idx on public.ogh_purchase_order_lines(company_id,purchase_order_id);

create table public.ogh_contracts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid,
  supplier_id uuid not null,
  purchase_order_id uuid,
  contract_code text not null,
  contract_title text not null,
  contract_type text not null default 'other'
    check(contract_type in ('supply','service','lease','consultancy','construction','framework','licence','other')),
  status text not null default 'draft'
    check(status in ('draft','under_review','executed','active','expired','terminated','renewed','cancelled')),
  effective_date date,
  expiry_date date,
  renewal_date date,
  notice_period_days integer check(notice_period_days is null or notice_period_days >= 0),
  contract_value numeric(20,4) check(contract_value is null or contract_value >= 0),
  currency_code text,
  scope_summary text,
  key_obligations text,
  performance_terms text,
  termination_terms text,
  governing_law text,
  signed_reference text,
  evidence_references text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_contracts_sub_fk foreign key(subsidiary_id,company_id) references public.subsidiaries(id,company_id) on delete restrict,
  constraint ogh_contracts_supplier_fk foreign key(supplier_id,company_id) references public.ogh_suppliers(id,company_id) on delete restrict,
  constraint ogh_contracts_po_fk foreign key(purchase_order_id,company_id) references public.ogh_purchase_orders(id,company_id) on delete restrict,
  constraint ogh_contracts_dates_ck check(expiry_date is null or effective_date is null or expiry_date >= effective_date),
  constraint ogh_contracts_code_ck check(length(btrim(contract_code)) between 2 and 60),
  constraint ogh_contracts_title_ck check(length(btrim(contract_title)) between 3 and 200),
  constraint ogh_contracts_code_uq unique(company_id,contract_code),
  constraint ogh_contracts_id_company_uq unique(id,company_id)
);
create index ogh_contracts_scope_status_idx on public.ogh_contracts(company_id,subsidiary_id,status);
create index ogh_contracts_supplier_idx on public.ogh_contracts(company_id,supplier_id);
create index ogh_contracts_expiry_idx on public.ogh_contracts(company_id,expiry_date) where status in ('executed','active');

do $$
declare t text;
begin
  foreach t in array array[
    'ogh_suppliers','ogh_procurement_requests','ogh_procurement_request_lines',
    'ogh_supplier_quotes','ogh_purchase_orders','ogh_purchase_order_lines','ogh_contracts'
  ] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from anon, authenticated',t);
    execute format('grant select, insert, update on table public.%I to authenticated',t);
    execute format('create policy %I on public.%I for all to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id))',t||'_group_admin',t);
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()',t||'_set_updated_at',t);
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function ogh_private.capture_ogh_operational_change()',t||'_audit',t);
  end loop;
end $$;
