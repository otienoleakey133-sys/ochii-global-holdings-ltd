-- OGH Phase 1 finance refinement: foreign-key indexes and account/period controls.

create index ogh_accounting_policies_created_by_idx on public.ogh_accounting_policies(created_by);
create index ogh_accounting_policies_evidence_idx on public.ogh_accounting_policies(company_id,evidence_id);
create index ogh_consolidation_scope_created_by_idx on public.ogh_consolidation_scope(created_by);
create index ogh_consolidation_scope_evidence_idx on public.ogh_consolidation_scope(company_id,evidence_id);
create index ogh_consolidation_scope_subsidiary_fk_idx on public.ogh_consolidation_scope(subsidiary_id,company_id);
create index ogh_finance_accounts_created_by_idx on public.ogh_finance_accounts(created_by);
create index ogh_finance_accounts_parent_fk_idx on public.ogh_finance_accounts(company_id,parent_account_id);
create index ogh_finance_settings_created_by_idx on public.ogh_finance_settings(created_by);
create index ogh_financial_periods_closed_by_idx on public.ogh_financial_periods(closed_by);
create index ogh_financial_periods_created_by_idx on public.ogh_financial_periods(created_by);
create index ogh_journal_entries_created_by_idx on public.ogh_journal_entries(created_by);
create index ogh_journal_entries_posted_by_idx on public.ogh_journal_entries(posted_by);
create index ogh_journal_entries_subsidiary_fk_idx on public.ogh_journal_entries(subsidiary_id,company_id);

create or replace function ogh_private.set_ogh_financial_period_closure_actor()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if old.status='open' and new.status in ('closed','locked') then
    new.closed_by := coalesce(new.closed_by, auth.uid());
  elsif new.status='open' then
    new.closed_by := null;
  end if;
  return new;
end;
$function$;

create trigger ogh_financial_periods_closure_actor
before update on public.ogh_financial_periods
for each row execute function ogh_private.set_ogh_financial_period_closure_actor();

create or replace function ogh_private.guard_ogh_finance_account_hierarchy()
returns trigger
language plpgsql
set search_path = ''
as $function$
declare
  v_parent_active boolean;
  v_parent_postable boolean;
begin
  if new.parent_account_id is not null then
    select a.is_active, a.is_postable
      into v_parent_active, v_parent_postable
    from public.ogh_finance_accounts a
    where a.company_id=new.company_id and a.id=new.parent_account_id;

    if not found then
      raise exception 'Parent account must exist in the same company';
    end if;
    if not v_parent_active then
      raise exception 'An inactive account cannot be used as a parent';
    end if;
    if v_parent_postable then
      raise exception 'A parent account must be marked non-postable';
    end if;

    if exists (
      with recursive ancestors(id,parent_account_id) as (
        select a.id,a.parent_account_id
        from public.ogh_finance_accounts a
        where a.company_id=new.company_id and a.id=new.parent_account_id
        union all
        select a.id,a.parent_account_id
        from public.ogh_finance_accounts a
        join ancestors x on a.id=x.parent_account_id
        where a.company_id=new.company_id
      )
      select 1 from ancestors where id=new.id
    ) then
      raise exception 'Account hierarchy cannot contain a cycle';
    end if;
  end if;

  if new.is_postable and exists (
    select 1 from public.ogh_finance_accounts child
    where child.company_id=new.company_id and child.parent_account_id=new.id
  ) then
    raise exception 'An account with child accounts must remain non-postable';
  end if;
  return new;
end;
$function$;

create trigger ogh_finance_accounts_hierarchy_guard
before insert or update on public.ogh_finance_accounts
for each row execute function ogh_private.guard_ogh_finance_account_hierarchy();

revoke all on function ogh_private.set_ogh_financial_period_closure_actor() from public, anon, authenticated;
revoke all on function ogh_private.guard_ogh_finance_account_hierarchy() from public, anon, authenticated;
drop function ogh_private.guard_ogh_finance_period_overlap();
