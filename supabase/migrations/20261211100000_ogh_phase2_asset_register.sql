-- F2_ASSETS: productive asset register, movements and maintenance planning.
-- Foundation only: no assets, acquisitions, values or maintenance activity are seeded.

create table public.ogh_assets (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid,
  department_id uuid,
  supplier_id uuid,
  purchase_order_id uuid,
  asset_code text not null,
  asset_name text not null,
  asset_category text not null default 'other'
    check(asset_category in ('land','building','plant_machinery','motor_vehicle','furniture_fittings','computer_equipment','software_intangible','infrastructure','agricultural_equipment','energy_equipment','medical_equipment','other')),
  description text,
  serial_number text,
  registration_number text,
  acquisition_type text not null default 'purchase'
    check(acquisition_type in ('purchase','lease','donation','transfer','construction','other')),
  acquisition_date date,
  in_service_date date,
  acquisition_cost numeric(20,4) check(acquisition_cost is null or acquisition_cost >= 0),
  currency_code text,
  useful_life_months integer check(useful_life_months is null or useful_life_months > 0),
  residual_value numeric(20,4) check(residual_value is null or residual_value >= 0),
  depreciation_method text not null default 'not_assessed'
    check(depreciation_method in ('not_assessed','straight_line','reducing_balance','units_of_production','not_depreciated','other')),
  asset_status text not null default 'proposed'
    check(asset_status in ('proposed','approved_for_acquisition','ordered','under_construction','in_service','under_maintenance','impaired','disposed','written_off','leased','inactive')),
  condition_status text not null default 'not_assessed'
    check(condition_status in ('not_assessed','new','good','fair','poor','unserviceable')),
  location_description text,
  custodian_name text,
  ownership_status text not null default 'not_verified'
    check(ownership_status in ('not_verified','owned','leased','financed','third_party','disputed')),
  title_or_ownership_reference text,
  insurance_reference text,
  warranty_expiry_date date,
  evidence_references text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_assets_sub_fk foreign key(subsidiary_id,company_id) references public.subsidiaries(id,company_id) on delete restrict,
  constraint ogh_assets_department_fk foreign key(department_id,company_id) references public.departments(id,company_id) on delete restrict,
  constraint ogh_assets_supplier_fk foreign key(supplier_id,company_id) references public.ogh_suppliers(id,company_id) on delete restrict,
  constraint ogh_assets_purchase_order_fk foreign key(purchase_order_id,company_id,supplier_id) references public.ogh_purchase_orders(id,company_id,supplier_id) on delete restrict,
  constraint ogh_assets_code_ck check(length(btrim(asset_code)) between 2 and 60),
  constraint ogh_assets_name_ck check(length(btrim(asset_name)) between 2 and 200),
  constraint ogh_assets_cost_residual_ck check(residual_value is null or acquisition_cost is null or residual_value <= acquisition_cost),
  constraint ogh_assets_service_date_ck check(in_service_date is null or acquisition_date is null or in_service_date >= acquisition_date),
  constraint ogh_assets_code_uq unique(company_id,asset_code),
  constraint ogh_assets_id_company_uq unique(id,company_id)
);
create index ogh_assets_company_status_idx on public.ogh_assets(company_id,asset_status,asset_category);
create index ogh_assets_subsidiary_idx on public.ogh_assets(company_id,subsidiary_id);
create index ogh_assets_department_idx on public.ogh_assets(company_id,department_id);

create table public.ogh_asset_movements (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  asset_id uuid not null,
  movement_type text not null
    check(movement_type in ('location_change','custodian_change','subsidiary_transfer','department_transfer','condition_update','status_update','ownership_update','other')),
  effective_date date not null,
  from_location text,
  to_location text,
  from_custodian text,
  to_custodian text,
  from_subsidiary_id uuid,
  to_subsidiary_id uuid,
  from_department_id uuid,
  to_department_id uuid,
  movement_reason text,
  authorisation_reference text,
  evidence_references text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint ogh_asset_movements_asset_fk foreign key(asset_id,company_id) references public.ogh_assets(id,company_id) on delete restrict,
  constraint ogh_asset_movements_from_sub_fk foreign key(from_subsidiary_id,company_id) references public.subsidiaries(id,company_id) on delete restrict,
  constraint ogh_asset_movements_to_sub_fk foreign key(to_subsidiary_id,company_id) references public.subsidiaries(id,company_id) on delete restrict,
  constraint ogh_asset_movements_from_dept_fk foreign key(from_department_id,company_id) references public.departments(id,company_id) on delete restrict,
  constraint ogh_asset_movements_to_dept_fk foreign key(to_department_id,company_id) references public.departments(id,company_id) on delete restrict
);
create index ogh_asset_movements_asset_date_idx on public.ogh_asset_movements(company_id,asset_id,effective_date desc);

create table public.ogh_asset_maintenance (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  asset_id uuid not null,
  maintenance_type text not null default 'preventive'
    check(maintenance_type in ('preventive','corrective','inspection','calibration','upgrade','other')),
  status text not null default 'planned'
    check(status in ('planned','scheduled','in_progress','completed','deferred','cancelled')),
  description text not null,
  scheduled_date date,
  completed_date date,
  supplier_id uuid,
  estimated_cost numeric(20,4) check(estimated_cost is null or estimated_cost >= 0),
  actual_cost numeric(20,4) check(actual_cost is null or actual_cost >= 0),
  currency_code text,
  work_order_reference text,
  evidence_references text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_asset_maintenance_asset_fk foreign key(asset_id,company_id) references public.ogh_assets(id,company_id) on delete restrict,
  constraint ogh_asset_maintenance_supplier_fk foreign key(supplier_id,company_id) references public.ogh_suppliers(id,company_id) on delete restrict,
  constraint ogh_asset_maintenance_dates_ck check(completed_date is null or scheduled_date is null or completed_date >= scheduled_date),
  constraint ogh_asset_maintenance_cost_ck check(actual_cost is null or estimated_cost is null or actual_cost >= 0)
);
create index ogh_asset_maintenance_asset_idx on public.ogh_asset_maintenance(company_id,asset_id,status);
create index ogh_asset_maintenance_schedule_idx on public.ogh_asset_maintenance(company_id,scheduled_date) where status in ('planned','scheduled','in_progress');

do $$
declare t text;
begin
  foreach t in array array['ogh_assets','ogh_asset_movements','ogh_asset_maintenance'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from anon, authenticated',t);
    execute format('grant select, insert, update on table public.%I to authenticated',t);
    execute format('create policy %I on public.%I for all to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id))',t||'_group_admin',t);
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()',t||'_set_updated_at',t);
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function ogh_private.capture_ogh_operational_change()',t||'_audit',t);
  end loop;
end $$;
