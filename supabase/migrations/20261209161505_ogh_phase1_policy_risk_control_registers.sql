-- Phase 1: governance policies, enterprise risk and internal-control registers.
-- No business records are seeded. All tables are company-scoped and owner-gated.

create table public.ogh_corporate_policies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  policy_code text not null,
  title text not null,
  category text not null check (category in ('governance','risk','compliance','finance','human_resources','information_security','data_protection','operations','health_safety','other')),
  purpose text not null default '',
  scope text not null default '',
  policy_owner text,
  version_label text not null default '1.0',
  status text not null default 'draft' check (status in ('draft','under_review','approved','active','retired')),
  effective_date date,
  review_due_date date,
  approval_reference text,
  external_reference text,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_corporate_policies_company_code_uq unique (company_id, policy_code),
  constraint ogh_corporate_policies_review_dates_ck check (review_due_date is null or effective_date is null or review_due_date >= effective_date)
);

create table public.ogh_enterprise_risks (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  risk_code text not null,
  title text not null,
  category text not null check (category in ('strategic','financial','operational','legal_regulatory','technology_cyber','people','health_safety','reputational','environmental','other')),
  description text not null default '',
  causes text,
  potential_impact text,
  inherent_likelihood smallint not null check (inherent_likelihood between 1 and 5),
  inherent_impact smallint not null check (inherent_impact between 1 and 5),
  inherent_score smallint generated always as (inherent_likelihood * inherent_impact) stored,
  treatment_strategy text check (treatment_strategy is null or treatment_strategy in ('avoid','reduce','transfer','accept')),
  treatment_plan text,
  residual_likelihood smallint check (residual_likelihood between 1 and 5),
  residual_impact smallint check (residual_impact between 1 and 5),
  residual_score smallint generated always as (
    case when residual_likelihood is null or residual_impact is null then null
    else residual_likelihood * residual_impact end
  ) stored,
  status text not null default 'identified' check (status in ('identified','assessing','treatment_planned','monitoring','accepted','closed')),
  risk_owner text,
  next_review_date date,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_enterprise_risks_company_code_uq unique (company_id, risk_code),
  constraint ogh_enterprise_risks_residual_pair_ck check (
    (residual_likelihood is null and residual_impact is null)
    or (residual_likelihood is not null and residual_impact is not null)
  )
);

create table public.ogh_internal_controls (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  control_code text not null,
  title text not null,
  control_objective text not null default '',
  description text not null default '',
  control_type text not null check (control_type in ('preventive','detective','corrective','directive')),
  frequency text not null check (frequency in ('event_based','daily','weekly','monthly','quarterly','annually','continuous')),
  control_owner text,
  implementation_status text not null default 'planned' check (implementation_status in ('planned','designed','implemented','testing','operating','needs_remediation','retired')),
  evidence_reference text,
  last_tested_on date,
  next_test_due date,
  notes text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_internal_controls_company_code_uq unique (company_id, control_code),
  constraint ogh_internal_controls_id_company_uq unique (id, company_id),
  constraint ogh_internal_controls_test_dates_ck check (next_test_due is null or last_tested_on is null or next_test_due >= last_tested_on)
);

create table public.ogh_control_assessments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  control_id uuid not null,
  assessment_date date not null default current_date,
  test_method text not null,
  test_scope text not null default '',
  sample_size integer check (sample_size is null or sample_size >= 0),
  outcome text not null check (outcome in ('effective','partially_effective','ineffective','not_tested')),
  findings text not null default '',
  remediation_due_date date,
  evidence_reference text,
  assessed_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint ogh_control_assessments_control_company_fk
    foreign key (control_id, company_id)
    references public.ogh_internal_controls(id, company_id) on delete restrict
);

create index ogh_corporate_policies_company_status_idx on public.ogh_corporate_policies(company_id, status, updated_at desc);
create index ogh_enterprise_risks_company_status_idx on public.ogh_enterprise_risks(company_id, status, updated_at desc);
create index ogh_internal_controls_company_status_idx on public.ogh_internal_controls(company_id, implementation_status, updated_at desc);
create index ogh_control_assessments_control_date_idx on public.ogh_control_assessments(control_id, assessment_date desc);

alter table public.ogh_corporate_policies enable row level security;
alter table public.ogh_enterprise_risks enable row level security;
alter table public.ogh_internal_controls enable row level security;
alter table public.ogh_control_assessments enable row level security;

revoke all on table public.ogh_corporate_policies from anon, authenticated;
revoke all on table public.ogh_enterprise_risks from anon, authenticated;
revoke all on table public.ogh_internal_controls from anon, authenticated;
revoke all on table public.ogh_control_assessments from anon, authenticated;

grant select, insert, update on table public.ogh_corporate_policies to authenticated;
grant select, insert, update on table public.ogh_enterprise_risks to authenticated;
grant select, insert, update on table public.ogh_internal_controls to authenticated;
grant select, insert on table public.ogh_control_assessments to authenticated;

create policy ogh_corporate_policies_group_admin on public.ogh_corporate_policies for all to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id));
create policy ogh_enterprise_risks_group_admin on public.ogh_enterprise_risks for all to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id));
create policy ogh_internal_controls_group_admin on public.ogh_internal_controls for all to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id));
create policy ogh_control_assessments_group_admin_select on public.ogh_control_assessments for select to authenticated using (ogh_private.is_group_admin(company_id));
create policy ogh_control_assessments_group_admin_insert on public.ogh_control_assessments for insert to authenticated with check (ogh_private.is_group_admin(company_id));

create trigger ogh_corporate_policies_set_updated_at before update on public.ogh_corporate_policies for each row execute function public.set_updated_at();
create trigger ogh_enterprise_risks_set_updated_at before update on public.ogh_enterprise_risks for each row execute function public.set_updated_at();
create trigger ogh_internal_controls_set_updated_at before update on public.ogh_internal_controls for each row execute function public.set_updated_at();

create trigger ogh_corporate_policies_audit after insert or update or delete on public.ogh_corporate_policies for each row execute function ogh_private.capture_ogh_operational_change();
create trigger ogh_enterprise_risks_audit after insert or update or delete on public.ogh_enterprise_risks for each row execute function ogh_private.capture_ogh_operational_change();
create trigger ogh_internal_controls_audit after insert or update or delete on public.ogh_internal_controls for each row execute function ogh_private.capture_ogh_operational_change();
create trigger ogh_control_assessments_audit after insert on public.ogh_control_assessments for each row execute function ogh_private.capture_ogh_operational_change();
