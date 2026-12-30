-- Add one investor account per authenticated user and company scope.
-- A null subsidiary_id represents the parent company; a non-null value represents one subsidiary.

alter table public.ogh_investor_accounts
  add column if not exists subsidiary_id uuid references public.subsidiaries(id) on delete restrict;

alter table public.ogh_investor_accounts
  drop constraint if exists ogh_investor_accounts_user_id_key;

create unique index if not exists ogh_investor_accounts_user_company_scope_uidx
  on public.ogh_investor_accounts(user_id, company_id, coalesce(subsidiary_id,'00000000-0000-0000-0000-000000000000'::uuid));

create index if not exists ogh_investor_accounts_subsidiary_idx
  on public.ogh_investor_accounts(subsidiary_id);

alter table public.ogh_investor_accounts
  add constraint ogh_investor_accounts_subsidiary_scope_check
  check (subsidiary_id is null or company_id = '6b643edf-ec87-49ef-aa30-07b698df8b95'::uuid);

drop policy if exists ogh_investor_accounts_owner_insert on public.ogh_investor_accounts;
create policy ogh_investor_accounts_owner_insert
on public.ogh_investor_accounts for insert to authenticated
with check (
  user_id = (select auth.uid())
  and account_status = 'pending'
  and kyc_status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
  and company_id = '6b643edf-ec87-49ef-aa30-07b698df8b95'::uuid
  and lower(contact_email) = lower(coalesce((select auth.jwt())->>'email',''))
  and (
    subsidiary_id is null
    or exists (
      select 1 from public.subsidiaries s
      where s.id = ogh_investor_accounts.subsidiary_id
        and s.company_id = ogh_investor_accounts.company_id
        and s.status = 'active'
    )
  )
);

create or replace function public.ogh_validate_investment_scope()
returns trigger language plpgsql security invoker set search_path = ''
as $$
declare expected_company uuid; expected_subsidiary uuid;
begin
  if new.subsidiary_id is not null then
    select s.company_id into expected_company
    from public.subsidiaries s where s.id = new.subsidiary_id;
    if expected_company is null or expected_company <> new.company_id then
      raise exception 'Investment subsidiary does not belong to the specified parent company';
    end if;
  end if;

  if tg_table_name in ('ogh_investment_enquiries','ogh_investment_transactions','ogh_investment_share_ledger')
     and new.share_class_id is not null then
    select c.company_id,c.subsidiary_id into expected_company,expected_subsidiary
    from public.ogh_investment_share_classes c where c.id = new.share_class_id;
    if expected_company is null or expected_company <> new.company_id
       or expected_subsidiary is distinct from new.subsidiary_id then
      raise exception 'Share class does not match the selected company and subsidiary';
    end if;
  end if;

  if tg_table_name in ('ogh_investment_enquiries','ogh_investment_transactions','ogh_investment_share_ledger') then
    if not exists (
      select 1 from public.ogh_investor_accounts a
      where a.id = new.investor_account_id
        and a.user_id = new.user_id
        and a.company_id = new.company_id
        and a.subsidiary_id is not distinct from new.subsidiary_id
    ) then
      raise exception 'Investor account does not match the owner and selected company investment portal';
    end if;
  end if;

  return new;
end;
$$;

drop policy if exists ogh_investment_enquiries_owner_insert on public.ogh_investment_enquiries;
create policy ogh_investment_enquiries_owner_insert
on public.ogh_investment_enquiries for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'received'
  and reviewed_by is null
  and reviewed_at is null
  and company_id = '6b643edf-ec87-49ef-aa30-07b698df8b95'::uuid
  and exists (
    select 1 from public.ogh_investor_accounts a
    where a.id = investor_account_id
      and a.user_id = (select auth.uid())
      and a.company_id = ogh_investment_enquiries.company_id
      and a.subsidiary_id is not distinct from ogh_investment_enquiries.subsidiary_id
      and a.account_status <> 'closed'
  )
);
