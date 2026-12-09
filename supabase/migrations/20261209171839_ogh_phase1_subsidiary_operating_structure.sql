-- F1_STRUCTURE: strengthen subsidiary and department operating-structure records.
-- Existing subsidiary records are preserved. No department or operating profile is seeded.

alter table public.departments
  add column department_code text,
  add column function_category text,
  add column display_order integer not null default 0;

alter table public.departments
  add constraint departments_department_code_format_ck
    check (department_code is null or department_code ~ '^[A-Z0-9][A-Z0-9_-]{1,31}$'),
  add constraint departments_function_category_ck
    check (function_category is null or function_category in (
      'executive','finance','legal_compliance','risk_assurance','operations',
      'human_resources','technology','commercial','communications',
      'research_development','administration','other'
    )),
  add constraint departments_display_order_ck check (display_order >= 0),
  add constraint departments_id_company_uq unique (id, company_id),
  add constraint departments_subsidiary_company_fk
    foreign key (subsidiary_id, company_id)
    references public.subsidiaries(id, company_id)
    on delete restrict;

create unique index departments_subsidiary_code_uq
  on public.departments(company_id, subsidiary_id, upper(department_code))
  where subsidiary_id is not null and department_code is not null;

create unique index departments_group_code_uq
  on public.departments(company_id, upper(department_code))
  where subsidiary_id is null and department_code is not null;

create index departments_subsidiary_company_idx
  on public.departments(subsidiary_id, company_id);

create index departments_department_head_idx
  on public.departments(department_head)
  where department_head is not null;

create table public.ogh_subsidiary_operating_profiles (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid not null unique,
  strategic_mandate text,
  business_scope text,
  operating_model text,
  target_markets text,
  key_functions text,
  regulatory_considerations text,
  reporting_relationship text,
  operational_dependencies text,
  operating_stage text not null default 'not_assessed'
    check (operating_stage in ('not_assessed','design','setup','pilot','operating','paused')),
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_subsidiary_operating_profiles_sub_company_fk
    foreign key (subsidiary_id, company_id)
    references public.subsidiaries(id, company_id)
    on delete restrict
);

create index ogh_subsidiary_operating_profiles_company_stage_idx
  on public.ogh_subsidiary_operating_profiles(company_id, operating_stage);

create index ogh_subsidiary_operating_profiles_created_by_idx
  on public.ogh_subsidiary_operating_profiles(created_by)
  where created_by is not null;

alter table public.ogh_subsidiary_operating_profiles enable row level security;

revoke all on table public.ogh_subsidiary_operating_profiles from anon, authenticated;
grant select, insert, update on table public.ogh_subsidiary_operating_profiles to authenticated;

create policy ogh_subsidiary_operating_profiles_group_admin
  on public.ogh_subsidiary_operating_profiles
  for all to authenticated
  using (ogh_private.is_group_admin(company_id))
  with check (ogh_private.is_group_admin(company_id));

create trigger ogh_subsidiary_operating_profiles_set_updated_at
  before update on public.ogh_subsidiary_operating_profiles
  for each row execute function public.set_updated_at();

create trigger ogh_subsidiary_operating_profiles_audit
  after insert or update or delete on public.ogh_subsidiary_operating_profiles
  for each row execute function ogh_private.capture_ogh_operational_change();
