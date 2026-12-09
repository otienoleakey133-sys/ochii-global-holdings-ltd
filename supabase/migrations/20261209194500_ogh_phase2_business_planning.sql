-- F2_BUSINESS: versioned subsidiary business plans and proposed offerings.
-- Development foundation only. No commercial facts or sample records are seeded.

create table public.ogh_subsidiary_business_plans (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid not null,
  version_number integer not null default 1,
  status text not null default 'draft'
    check (status in ('draft','in_development','current','superseded','archived')),
  plan_title text not null,
  strategic_objective text,
  business_scope text,
  target_customer_segments text,
  geographic_markets text,
  value_proposition text,
  operating_model text,
  revenue_model_summary text,
  revenue_assumptions text,
  capability_requirements text,
  operational_dependencies text,
  principal_risks text,
  regulatory_considerations text,
  commercial_validation_summary text,
  key_assumptions text,
  evidence_references text,
  notes text,
  supersedes_id uuid,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_subsidiary_business_plans_sub_company_fk
    foreign key (subsidiary_id, company_id)
    references public.subsidiaries(id, company_id) on delete restrict,
  constraint ogh_subsidiary_business_plans_version_ck
    check (version_number > 0),
  constraint ogh_subsidiary_business_plans_title_ck
    check (length(btrim(plan_title)) between 3 and 180),
  constraint ogh_subsidiary_business_plans_id_company_sub_uq
    unique (id, company_id, subsidiary_id),
  constraint ogh_subsidiary_business_plans_version_uq
    unique (subsidiary_id, version_number),
  constraint ogh_subsidiary_business_plans_supersedes_fk
    foreign key (supersedes_id, company_id, subsidiary_id)
    references public.ogh_subsidiary_business_plans(id, company_id, subsidiary_id)
    on delete restrict
);

create unique index ogh_subsidiary_business_plans_one_current_uq
  on public.ogh_subsidiary_business_plans(subsidiary_id)
  where status = 'current';

create index ogh_subsidiary_business_plans_company_status_idx
  on public.ogh_subsidiary_business_plans(company_id, status);

create index ogh_subsidiary_business_plans_subsidiary_updated_idx
  on public.ogh_subsidiary_business_plans(subsidiary_id, updated_at desc);

create index ogh_subsidiary_business_plans_supersedes_idx
  on public.ogh_subsidiary_business_plans(supersedes_id)
  where supersedes_id is not null;

create table public.ogh_business_plan_offerings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid not null,
  business_plan_id uuid not null,
  offering_type text not null check (offering_type in ('product','service')),
  offering_name text not null,
  description text,
  customer_problem text,
  target_customer text,
  value_proposition text,
  revenue_model text not null default 'not_defined'
    check (revenue_model in (
      'one_time_sale','subscription','usage_based','commission',
      'licensing','advertising','service_fee','other','not_defined'
    )),
  pricing_assumptions text,
  validation_status text not null default 'not_assessed'
    check (validation_status in (
      'not_assessed','hypothesis','researching','validated','rejected','withdrawn'
    )),
  evidence_references text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_business_plan_offerings_name_ck
    check (length(btrim(offering_name)) between 2 and 180),
  constraint ogh_business_plan_offerings_plan_fk
    foreign key (business_plan_id, company_id, subsidiary_id)
    references public.ogh_subsidiary_business_plans(id, company_id, subsidiary_id)
    on delete restrict
);

create index ogh_business_plan_offerings_plan_idx
  on public.ogh_business_plan_offerings(business_plan_id, created_at desc);

create index ogh_business_plan_offerings_company_sub_idx
  on public.ogh_business_plan_offerings(company_id, subsidiary_id);

create index ogh_business_plan_offerings_created_by_idx
  on public.ogh_business_plan_offerings(created_by)
  where created_by is not null;

alter table public.ogh_subsidiary_business_plans enable row level security;
alter table public.ogh_business_plan_offerings enable row level security;

revoke all on table public.ogh_subsidiary_business_plans from anon, authenticated;
revoke all on table public.ogh_business_plan_offerings from anon, authenticated;

grant select, insert, update on table public.ogh_subsidiary_business_plans to authenticated;
grant select, insert, update on table public.ogh_business_plan_offerings to authenticated;

create policy ogh_subsidiary_business_plans_group_admin
  on public.ogh_subsidiary_business_plans
  for all to authenticated
  using (ogh_private.is_group_admin(company_id))
  with check (ogh_private.is_group_admin(company_id));

create policy ogh_business_plan_offerings_group_admin
  on public.ogh_business_plan_offerings
  for all to authenticated
  using (ogh_private.is_group_admin(company_id))
  with check (ogh_private.is_group_admin(company_id));

create trigger ogh_subsidiary_business_plans_set_updated_at
  before update on public.ogh_subsidiary_business_plans
  for each row execute function public.set_updated_at();

create trigger ogh_subsidiary_business_plans_audit
  after insert or update or delete on public.ogh_subsidiary_business_plans
  for each row execute function ogh_private.capture_ogh_operational_change();

create trigger ogh_business_plan_offerings_set_updated_at
  before update on public.ogh_business_plan_offerings
  for each row execute function public.set_updated_at();

create trigger ogh_business_plan_offerings_audit
  after insert or update or delete on public.ogh_business_plan_offerings
  for each row execute function ogh_private.capture_ogh_operational_change();
