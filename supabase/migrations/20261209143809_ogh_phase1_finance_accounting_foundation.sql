-- OGH Phase 1: Group Accounting and Reporting Framework
-- Schema foundation only. No account balances, periods, currencies, or transactions are seeded.
-- Access is limited to authenticated group administrators through RLS.
-- Posted journals are immutable; corrections must use a reversing journal.

create table public.ogh_finance_settings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null unique references public.companies(id) on delete restrict,
  functional_currency char(3),
  reporting_currency char(3),
  fiscal_year_start_month smallint,
  accounting_basis text,
  consolidation_method text,
  effective_from date,
  status text not null default 'draft' check (status in ('draft','active','superseded')),
  notes text,
  created_by uuid references public.profiles(id) on delete restrict default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_finance_settings_currency_check check (
    (functional_currency is null or functional_currency ~ '^[A-Z]{3}$')
    and (reporting_currency is null or reporting_currency ~ '^[A-Z]{3}$')
  ),
  constraint ogh_finance_settings_fy_month_check check (
    fiscal_year_start_month is null or fiscal_year_start_month between 1 and 12
  ),
  constraint ogh_finance_settings_basis_check check (
    accounting_basis is null or accounting_basis in ('accrual','cash','other_to_define')
  ),
  constraint ogh_finance_settings_consolidation_check check (
    consolidation_method is null or consolidation_method in ('full','equity','proportionate','not_applicable','to_be_determined')
  )
);

create table public.ogh_accounting_policies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  policy_code text not null,
  title text not null,
  policy_area text not null,
  policy_text text not null default '',
  effective_from date,
  effective_to date,
  status text not null default 'draft' check (status in ('draft','active','superseded','withdrawn')),
  evidence_id uuid,
  notes text,
  created_by uuid references public.profiles(id) on delete restrict default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, policy_code),
  unique (company_id, id),
  constraint ogh_accounting_policies_dates_check check (
    effective_to is null or effective_from is null or effective_to >= effective_from
  ),
  constraint ogh_accounting_policies_evidence_fk foreign key (company_id, evidence_id)
    references public.ogh_corporate_evidence(company_id, id) on delete restrict
);

create table public.ogh_financial_periods (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  period_code text not null,
  period_name text not null,
  start_date date not null,
  end_date date not null,
  status text not null default 'open' check (status in ('open','closed','locked')),
  closed_at timestamptz,
  closed_by uuid references public.profiles(id) on delete restrict,
  notes text,
  created_by uuid references public.profiles(id) on delete restrict default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, period_code),
  unique (company_id, id),
  constraint ogh_financial_periods_dates_check check (end_date >= start_date),
  constraint ogh_financial_periods_close_fields_check check (
    (status = 'open' and closed_at is null and closed_by is null)
    or (status in ('closed','locked') and closed_at is not null)
  )
);

create table public.ogh_finance_accounts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  account_code text not null,
  account_name text not null,
  account_type text not null check (account_type in ('asset','liability','equity','revenue','expense','contra_asset','contra_liability','contra_equity','contra_revenue','contra_expense')),
  normal_balance text not null check (normal_balance in ('debit','credit')),
  parent_account_id uuid,
  is_postable boolean not null default true,
  is_active boolean not null default true,
  description text,
  created_by uuid references public.profiles(id) on delete restrict default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, account_code),
  unique (company_id, id),
  constraint ogh_finance_accounts_parent_fk foreign key (company_id, parent_account_id)
    references public.ogh_finance_accounts(company_id, id) on delete restrict,
  constraint ogh_finance_accounts_not_own_parent check (parent_account_id is null or parent_account_id <> id)
);

create table public.ogh_consolidation_scope (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid not null,
  consolidation_treatment text not null default 'pending'
    check (consolidation_treatment in ('full','equity','proportionate','excluded','pending')),
  ownership_percentage numeric(7,4),
  effective_from date,
  effective_to date,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','pending_evidence','verified','disputed')),
  evidence_id uuid,
  notes text,
  created_by uuid references public.profiles(id) on delete restrict default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, subsidiary_id),
  unique (company_id, id),
  constraint ogh_consolidation_scope_subsidiary_fk foreign key (subsidiary_id, company_id)
    references public.subsidiaries(id, company_id) on delete restrict,
  constraint ogh_consolidation_scope_evidence_fk foreign key (company_id, evidence_id)
    references public.ogh_corporate_evidence(company_id, id) on delete restrict,
  constraint ogh_consolidation_scope_percentage_check check (
    ownership_percentage is null or ownership_percentage between 0 and 100
  ),
  constraint ogh_consolidation_scope_dates_check check (
    effective_to is null or effective_from is null or effective_to >= effective_from
  )
);

create table public.ogh_journal_entries (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid,
  period_id uuid not null,
  journal_number text not null,
  entry_date date not null,
  description text not null,
  source_reference text,
  status text not null default 'draft' check (status in ('draft','posted','void')),
  reversal_of_entry_id uuid,
  posted_by uuid references public.profiles(id) on delete restrict,
  posted_at timestamptz,
  created_by uuid references public.profiles(id) on delete restrict default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, journal_number),
  unique (company_id, id),
  constraint ogh_journal_entries_period_fk foreign key (company_id, period_id)
    references public.ogh_financial_periods(company_id, id) on delete restrict,
  constraint ogh_journal_entries_subsidiary_fk foreign key (subsidiary_id, company_id)
    references public.subsidiaries(id, company_id) on delete restrict,
  constraint ogh_journal_entries_reversal_fk foreign key (company_id, reversal_of_entry_id)
    references public.ogh_journal_entries(company_id, id) on delete restrict,
  constraint ogh_journal_entries_post_fields_check check (
    (status = 'posted' and posted_at is not null)
    or (status <> 'posted' and posted_at is null)
  ),
  constraint ogh_journal_entries_not_self_reversal check (
    reversal_of_entry_id is null or reversal_of_entry_id <> id
  )
);

create unique index ogh_journal_entries_single_reversal_idx
  on public.ogh_journal_entries(company_id, reversal_of_entry_id)
  where reversal_of_entry_id is not null;

create table public.ogh_journal_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  journal_entry_id uuid not null,
  line_number integer not null,
  account_id uuid not null,
  description text,
  debit_amount numeric(20,4) not null default 0,
  credit_amount numeric(20,4) not null default 0,
  created_at timestamptz not null default now(),
  unique (journal_entry_id, line_number),
  constraint ogh_journal_lines_entry_fk foreign key (company_id, journal_entry_id)
    references public.ogh_journal_entries(company_id, id) on delete restrict,
  constraint ogh_journal_lines_account_fk foreign key (company_id, account_id)
    references public.ogh_finance_accounts(company_id, id) on delete restrict,
  constraint ogh_journal_lines_amount_check check (
    debit_amount >= 0 and credit_amount >= 0
    and ((debit_amount > 0 and credit_amount = 0)
      or (credit_amount > 0 and debit_amount = 0))
  ),
  constraint ogh_journal_lines_number_check check (line_number > 0)
);

create index ogh_finance_accounts_company_active_idx
  on public.ogh_finance_accounts(company_id, is_active, account_code);
create index ogh_financial_periods_company_dates_idx
  on public.ogh_financial_periods(company_id, start_date, end_date);
create index ogh_journal_entries_company_date_idx
  on public.ogh_journal_entries(company_id, entry_date desc);
create index ogh_journal_entries_period_status_idx
  on public.ogh_journal_entries(company_id, period_id, status);
create index ogh_journal_lines_entry_idx
  on public.ogh_journal_lines(company_id, journal_entry_id);
create index ogh_journal_lines_account_idx
  on public.ogh_journal_lines(company_id, account_id);
create index ogh_consolidation_scope_subsidiary_idx
  on public.ogh_consolidation_scope(company_id, subsidiary_id);

create or replace function ogh_private.guard_ogh_finance_record()
returns trigger
language plpgsql
set search_path = ''
as $function$
declare
  v_parent_status text;
  v_period_status text;
  v_draft_count bigint;
begin
  if tg_table_name = 'ogh_financial_periods' then
    if tg_op = 'UPDATE' then
      if old.status = 'locked' and new is distinct from old then
        raise exception 'A locked financial period is immutable';
      end if;
      if (new.start_date, new.end_date) is distinct from (old.start_date, old.end_date)
         and exists (select 1 from public.ogh_journal_entries e where e.company_id=old.company_id and e.period_id=old.id) then
        raise exception 'A period with journal entries cannot have its dates changed';
      end if;
      if old.status = 'open' and new.status in ('closed','locked') then
        select count(*) into v_draft_count
        from public.ogh_journal_entries e
        where e.company_id=old.company_id and e.period_id=old.id and e.status='draft';
        if v_draft_count > 0 then
          raise exception 'Cannot close a period while draft journal entries remain';
        end if;
        new.closed_at := coalesce(new.closed_at, now());
      elsif old.status in ('closed','locked') and new.status='open' then
        if old.status='locked' then
          raise exception 'A locked financial period cannot be reopened';
        end if;
        new.closed_at := null;
        new.closed_by := null;
      end if;
    end if;
    if tg_op = 'INSERT' or (tg_op='UPDATE' and (new.start_date,new.end_date) is distinct from (old.start_date,old.end_date)) then
      if exists (
        select 1 from public.ogh_financial_periods p
        where p.company_id=new.company_id
          and p.id is distinct from new.id
          and daterange(p.start_date,p.end_date,'[]') && daterange(new.start_date,new.end_date,'[]')
      ) then
        raise exception 'Financial periods for the same company cannot overlap';
      end if;
    end if;
    if tg_op='DELETE' and exists (
      select 1 from public.ogh_journal_entries e where e.company_id=old.company_id and e.period_id=old.id
    ) then
      raise exception 'A financial period containing journal entries cannot be deleted';
    end if;
    return case when tg_op='DELETE' then old else new end;
  elsif tg_table_name = 'ogh_journal_entries' then
    if tg_op='UPDATE' then
      if old.status='posted' then
        raise exception 'Posted journal entries are immutable; create a reversing journal instead';
      end if;
      if old.status='void' then
        raise exception 'Voided journal entries are immutable';
      end if;
      if old.status='draft' and new.status='posted' then
        select p.status into v_period_status
        from public.ogh_financial_periods p
        where p.company_id=new.company_id and p.id=new.period_id;
        if v_period_status is distinct from 'open' then
          raise exception 'Journal can only be posted into an open financial period';
        end if;
        if not exists (
          select 1 from public.ogh_financial_periods p
          where p.company_id=new.company_id and p.id=new.period_id
            and new.entry_date between p.start_date and p.end_date
        ) then
          raise exception 'Journal date must fall within its financial period';
        end if;
        if (select count(*) from public.ogh_journal_lines l
            where l.company_id=new.company_id and l.journal_entry_id=new.id) < 2 then
          raise exception 'A journal requires at least two lines before posting';
        end if;
        if (select coalesce(sum(l.debit_amount),0) from public.ogh_journal_lines l
            where l.company_id=new.company_id and l.journal_entry_id=new.id)
           <> (select coalesce(sum(l.credit_amount),0) from public.ogh_journal_lines l
            where l.company_id=new.company_id and l.journal_entry_id=new.id)
           or (select coalesce(sum(l.debit_amount),0) from public.ogh_journal_lines l
            where l.company_id=new.company_id and l.journal_entry_id=new.id) <= 0 then
          raise exception 'Journal debits and credits must balance to a positive equal total';
        end if;
        if exists (
          select 1 from public.ogh_journal_lines l
          join public.ogh_finance_accounts a on a.company_id=l.company_id and a.id=l.account_id
          where l.company_id=new.company_id and l.journal_entry_id=new.id
            and (not a.is_active or not a.is_postable)
        ) then
          raise exception 'All journal accounts must be active and postable';
        end if;
        if new.reversal_of_entry_id is not null then
          if not exists (
            select 1 from public.ogh_journal_entries original
            where original.company_id=new.company_id and original.id=new.reversal_of_entry_id
              and original.status='posted' and original.reversal_of_entry_id is null
          ) then
            raise exception 'A reversal must reference an original posted journal';
          end if;
          if exists (
            select 1
            from (
              select account_id, sum(debit_amount) debit_total, sum(credit_amount) credit_total
              from public.ogh_journal_lines
              where company_id=new.company_id and journal_entry_id=new.id
              group by account_id
            ) rev
            full join (
              select account_id, sum(debit_amount) debit_total, sum(credit_amount) credit_total
              from public.ogh_journal_lines
              where company_id=new.company_id and journal_entry_id=new.reversal_of_entry_id
              group by account_id
            ) orig using (account_id)
            where coalesce(rev.debit_total,0) <> coalesce(orig.credit_total,0)
               or coalesce(rev.credit_total,0) <> coalesce(orig.debit_total,0)
          ) then
            raise exception 'Reversal lines must exactly reverse the original journal by account';
          end if;
        end if;
        new.posted_at := coalesce(new.posted_at, now());
        new.posted_by := coalesce(new.posted_by, auth.uid());
      elsif new.status='void' then
        new.posted_at := null;
        new.posted_by := null;
      elsif new.status='draft' then
        new.posted_at := null;
        new.posted_by := null;
      end if;
    elsif tg_op='DELETE' and old.status <> 'draft' then
      raise exception 'Only draft journal entries may be deleted';
    end if;
    if tg_op='INSERT' then
      if new.status <> 'draft' then
        raise exception 'Journal entries must be created as drafts';
      end if;
      if not exists (
        select 1 from public.ogh_financial_periods p
        where p.company_id=new.company_id and p.id=new.period_id
          and new.entry_date between p.start_date and p.end_date and p.status='open'
      ) then
        raise exception 'Journal date must fall within an open financial period';
      end if;
    end if;
    return case when tg_op='DELETE' then old else new end;
  elsif tg_table_name='ogh_journal_lines' then
    select e.status into v_parent_status
    from public.ogh_journal_entries e
    where e.company_id=coalesce(new.company_id,old.company_id)
      and e.id=coalesce(new.journal_entry_id,old.journal_entry_id);
    if v_parent_status is distinct from 'draft' then
      raise exception 'Journal lines can only be changed while the parent journal is a draft';
    end if;
    if tg_op='DELETE' then return old; end if;
    if not exists (
      select 1 from public.ogh_finance_accounts a
      where a.company_id=new.company_id and a.id=new.account_id
        and a.is_active and a.is_postable
    ) then
      raise exception 'Journal line requires an active, postable account in the same company';
    end if;
    return new;
  end if;
  return case when tg_op='DELETE' then old else new end;
end;
$function$;

create or replace function ogh_private.guard_ogh_finance_period_overlap()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if exists (
    select 1 from public.ogh_financial_periods p
    where p.company_id=new.company_id and p.id is distinct from new.id
      and daterange(p.start_date,p.end_date,'[]') && daterange(new.start_date,new.end_date,'[]')
  ) then
    raise exception 'Financial periods for the same company cannot overlap';
  end if;
  return new;
end;
$function$;

create trigger ogh_financial_periods_guard
before insert or update or delete on public.ogh_financial_periods
for each row execute function ogh_private.guard_ogh_finance_record();

create trigger ogh_journal_entries_guard
before insert or update or delete on public.ogh_journal_entries
for each row execute function ogh_private.guard_ogh_finance_record();

create trigger ogh_journal_lines_guard
before insert or update or delete on public.ogh_journal_lines
for each row execute function ogh_private.guard_ogh_finance_record();

create trigger ogh_financial_periods_updated_at
before update on public.ogh_financial_periods
for each row execute function public.set_updated_at();

create trigger ogh_finance_settings_updated_at
before update on public.ogh_finance_settings
for each row execute function public.set_updated_at();

create trigger ogh_accounting_policies_updated_at
before update on public.ogh_accounting_policies
for each row execute function public.set_updated_at();

create trigger ogh_finance_accounts_updated_at
before update on public.ogh_finance_accounts
for each row execute function public.set_updated_at();

create trigger ogh_consolidation_scope_updated_at
before update on public.ogh_consolidation_scope
for each row execute function public.set_updated_at();

create trigger ogh_journal_entries_updated_at
before update on public.ogh_journal_entries
for each row execute function public.set_updated_at();

do $block$
declare
  t text;
begin
  foreach t in array array[
    'ogh_finance_settings','ogh_accounting_policies','ogh_financial_periods',
    'ogh_finance_accounts','ogh_consolidation_scope','ogh_journal_entries','ogh_journal_lines'
  ] loop
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function ogh_private.capture_ogh_operational_change()', t || '_audit', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for all to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id))', t || '_group_admin_all', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end
$block$;

revoke all on function ogh_private.guard_ogh_finance_record() from public, anon, authenticated;
revoke all on function ogh_private.guard_ogh_finance_period_overlap() from public, anon, authenticated;
