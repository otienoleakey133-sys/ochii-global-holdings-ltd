-- F2_BUDGETS: versioned group and subsidiary budgets with live budget-vs-actual reporting.
-- Schema foundation only. No budgets, targets, actuals, or sample records are seeded.

create table public.ogh_budgets (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid,
  financial_period_id uuid not null,
  budget_code text not null,
  budget_name text not null,
  version_number integer not null default 1,
  status text not null default 'draft'
    check (status in ('draft','proposed','baseline','superseded','archived')),
  assumptions text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_budgets_subsidiary_fk
    foreign key (subsidiary_id, company_id)
    references public.subsidiaries(id, company_id) on delete restrict,
  constraint ogh_budgets_period_fk
    foreign key (company_id, financial_period_id)
    references public.ogh_financial_periods(company_id, id) on delete restrict,
  constraint ogh_budgets_code_ck check (length(btrim(budget_code)) between 2 and 60),
  constraint ogh_budgets_name_ck check (length(btrim(budget_name)) between 3 and 180),
  constraint ogh_budgets_version_ck check (version_number > 0),
  constraint ogh_budgets_id_company_uq unique (id, company_id),
  constraint ogh_budgets_code_uq unique (company_id, budget_code)
);

create unique index ogh_budgets_version_scope_uq
  on public.ogh_budgets(company_id, coalesce(subsidiary_id, '00000000-0000-0000-0000-000000000000'::uuid), financial_period_id, version_number);
create unique index ogh_budgets_one_baseline_scope_uq
  on public.ogh_budgets(company_id, coalesce(subsidiary_id, '00000000-0000-0000-0000-000000000000'::uuid), financial_period_id)
  where status = 'baseline';
create index ogh_budgets_period_status_idx
  on public.ogh_budgets(company_id, financial_period_id, status);
create index ogh_budgets_subsidiary_idx
  on public.ogh_budgets(company_id, subsidiary_id, financial_period_id);

create table public.ogh_budget_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  budget_id uuid not null,
  account_id uuid not null,
  planned_amount numeric(20,4) not null check (planned_amount >= 0),
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_budget_lines_budget_fk
    foreign key (budget_id, company_id)
    references public.ogh_budgets(id, company_id) on delete restrict,
  constraint ogh_budget_lines_account_fk
    foreign key (company_id, account_id)
    references public.ogh_finance_accounts(company_id, id) on delete restrict,
  constraint ogh_budget_lines_budget_account_uq unique (budget_id, account_id)
);
create index ogh_budget_lines_company_account_idx
  on public.ogh_budget_lines(company_id, account_id);

alter table public.ogh_budgets enable row level security;
alter table public.ogh_budget_lines enable row level security;

revoke all on table public.ogh_budgets from anon, authenticated;
revoke all on table public.ogh_budget_lines from anon, authenticated;
grant select, insert, update on table public.ogh_budgets to authenticated;
grant select, insert, update on table public.ogh_budget_lines to authenticated;

create policy ogh_budgets_group_admin
  on public.ogh_budgets for all to authenticated
  using (ogh_private.is_group_admin(company_id))
  with check (ogh_private.is_group_admin(company_id));
create policy ogh_budget_lines_group_admin
  on public.ogh_budget_lines for all to authenticated
  using (ogh_private.is_group_admin(company_id))
  with check (ogh_private.is_group_admin(company_id));

create trigger ogh_budgets_set_updated_at
  before update on public.ogh_budgets
  for each row execute function public.set_updated_at();
create trigger ogh_budgets_audit
  after insert or update or delete on public.ogh_budgets
  for each row execute function ogh_private.capture_ogh_operational_change();
create trigger ogh_budget_lines_set_updated_at
  before update on public.ogh_budget_lines
  for each row execute function public.set_updated_at();
create trigger ogh_budget_lines_audit
  after insert or update or delete on public.ogh_budget_lines
  for each row execute function ogh_private.capture_ogh_operational_change();
