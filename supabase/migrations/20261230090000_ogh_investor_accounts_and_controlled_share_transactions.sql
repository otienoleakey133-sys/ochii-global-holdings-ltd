-- OGH investor accounts, company-scoped share records and controlled transaction workflow.
-- This migration creates investor onboarding and enquiry paths. Public dealing remains
-- closed until a share class has independently verified legal and regulatory authority.

create table if not exists public.ogh_investor_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  company_id uuid not null default '6b643edf-ec87-49ef-aa30-07b698df8b95' references public.companies(id) on delete restrict,
  account_reference text not null unique default ('INV-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
  legal_name text not null check (length(btrim(legal_name)) between 2 and 180),
  contact_email text not null check (length(btrim(contact_email)) between 5 and 254),
  contact_phone text,
  country_code char(2),
  account_status text not null default 'pending' check (account_status in ('pending','active','restricted','closed')),
  kyc_status text not null default 'pending' check (kyc_status in ('pending','in_review','verified','rejected','expired')),
  kyc_reference text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_investor_account_review_pair check ((reviewed_by is null) = (reviewed_at is null))
);

create table if not exists public.ogh_investment_share_classes (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid references public.subsidiaries(id) on delete restrict,
  class_code text not null check (class_code ~ '^[A-Z0-9_-]{2,24}$'),
  class_name text not null check (length(btrim(class_name)) between 2 and 120),
  currency_code char(3) not null default 'KES',
  nominal_value numeric(20,6) check (nominal_value is null or nominal_value >= 0),
  votes_per_share numeric(20,6) check (votes_per_share is null or votes_per_share >= 0),
  dividend_rights text,
  transfer_restrictions text,
  status text not null default 'proposed' check (status in ('proposed','approved','active','retired')),
  is_publicly_disclosed boolean not null default false,
  dealing_enabled boolean not null default false,
  legal_authority_verified boolean not null default false,
  regulatory_authority_verified boolean not null default false,
  approval_reference text,
  regulatory_reference text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_investment_share_class_scope_code unique (company_id, subsidiary_id, class_code),
  constraint ogh_investment_share_class_scope_id unique (company_id, subsidiary_id, id),
  constraint ogh_investment_share_class_dealing_gate check (
    not dealing_enabled or (
      status = 'active' and legal_authority_verified and regulatory_authority_verified
      and length(btrim(coalesce(approval_reference,''))) >= 6
      and length(btrim(coalesce(regulatory_reference,''))) >= 6
    )
  ),
  constraint ogh_investment_share_class_subsidiary_scope check (
    subsidiary_id is null or company_id = '6b643edf-ec87-49ef-aa30-07b698df8b95'::uuid
  )
);

create table if not exists public.ogh_investment_enquiries (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null default '6b643edf-ec87-49ef-aa30-07b698df8b95' references public.companies(id) on delete restrict,
  subsidiary_id uuid references public.subsidiaries(id) on delete restrict,
  investor_account_id uuid not null references public.ogh_investor_accounts(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  enquiry_type text not null check (enquiry_type in ('general','buy_interest','sell_interest','shareholder_support')),
  share_class_id uuid references public.ogh_investment_share_classes(id) on delete restrict,
  indicative_quantity numeric(20,6) check (indicative_quantity is null or indicative_quantity > 0),
  message text not null check (length(btrim(message)) between 5 and 3000),
  status text not null default 'received' check (status in ('received','under_review','responded','closed')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_investment_enquiry_review_pair check ((reviewed_by is null) = (reviewed_at is null)),
  constraint ogh_investment_enquiry_company_scope check (company_id = '6b643edf-ec87-49ef-aa30-07b698df8b95'::uuid)
);

create table if not exists public.ogh_investment_transactions (
  id uuid primary key default gen_random_uuid(),
  transaction_reference text not null unique default ('OGH-TXN-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid references public.subsidiaries(id) on delete restrict,
  investor_account_id uuid not null references public.ogh_investor_accounts(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  share_class_id uuid not null references public.ogh_investment_share_classes(id) on delete restrict,
  side text not null check (side in ('buy','sell')),
  quantity numeric(20,6) not null check (quantity > 0),
  limit_price numeric(20,6) check (limit_price is null or limit_price > 0),
  currency_code char(3) not null default 'KES',
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','rejected','cancelled','settled')),
  settlement_reference text,
  approval_reference text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  settled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ogh_investment_transaction_settlement_pair check (
    (status = 'settled' and settled_at is not null and length(btrim(coalesce(settlement_reference,''))) >= 6)
    or (status <> 'settled' and settled_at is null)
  ),
  constraint ogh_investment_transaction_review_pair check ((reviewed_by is null) = (reviewed_at is null)),
  constraint ogh_investment_transaction_approval_evidence_check check (
    status not in ('approved','settled')
    or (reviewed_by is not null and reviewed_at is not null and length(btrim(coalesce(approval_reference,''))) >= 6)
  )
);

create table if not exists public.ogh_investment_share_ledger (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null unique references public.ogh_investment_transactions(id) on delete restrict,
  company_id uuid not null references public.companies(id) on delete restrict,
  subsidiary_id uuid references public.subsidiaries(id) on delete restrict,
  investor_account_id uuid not null references public.ogh_investor_accounts(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  share_class_id uuid not null references public.ogh_investment_share_classes(id) on delete restrict,
  quantity_delta numeric(20,6) not null check (quantity_delta <> 0),
  currency_code char(3) not null,
  settlement_reference text not null,
  posted_at timestamptz not null default now(),
  posted_by uuid not null references auth.users(id)
);

create index if not exists ogh_investment_enquiries_user_created_idx on public.ogh_investment_enquiries(user_id,created_at desc);
create index if not exists ogh_investment_transactions_user_created_idx on public.ogh_investment_transactions(user_id,created_at desc);
create index if not exists ogh_investment_transactions_scope_status_idx on public.ogh_investment_transactions(company_id,subsidiary_id,status);
create index if not exists ogh_investment_share_ledger_user_class_idx on public.ogh_investment_share_ledger(user_id,share_class_id);
create index if not exists ogh_investor_accounts_company_idx on public.ogh_investor_accounts(company_id);
create index if not exists ogh_investor_accounts_reviewed_by_idx on public.ogh_investor_accounts(reviewed_by);
create index if not exists ogh_investment_share_classes_subsidiary_idx on public.ogh_investment_share_classes(subsidiary_id);
create index if not exists ogh_investment_share_classes_created_by_idx on public.ogh_investment_share_classes(created_by);
create index if not exists ogh_investment_enquiries_company_idx on public.ogh_investment_enquiries(company_id);
create index if not exists ogh_investment_enquiries_account_idx on public.ogh_investment_enquiries(investor_account_id);
create index if not exists ogh_investment_enquiries_reviewed_by_idx on public.ogh_investment_enquiries(reviewed_by);
create index if not exists ogh_investment_enquiries_share_class_idx on public.ogh_investment_enquiries(share_class_id);
create index if not exists ogh_investment_enquiries_subsidiary_idx on public.ogh_investment_enquiries(subsidiary_id);
create index if not exists ogh_investment_transactions_account_idx on public.ogh_investment_transactions(investor_account_id);
create index if not exists ogh_investment_transactions_reviewed_by_idx on public.ogh_investment_transactions(reviewed_by);
create index if not exists ogh_investment_transactions_share_class_idx on public.ogh_investment_transactions(share_class_id);
create index if not exists ogh_investment_transactions_subsidiary_idx on public.ogh_investment_transactions(subsidiary_id);
create index if not exists ogh_investment_share_ledger_company_idx on public.ogh_investment_share_ledger(company_id);
create index if not exists ogh_investment_share_ledger_account_idx on public.ogh_investment_share_ledger(investor_account_id);
create index if not exists ogh_investment_share_ledger_posted_by_idx on public.ogh_investment_share_ledger(posted_by);
create index if not exists ogh_investment_share_ledger_share_class_idx on public.ogh_investment_share_ledger(share_class_id);
create index if not exists ogh_investment_share_ledger_subsidiary_idx on public.ogh_investment_share_ledger(subsidiary_id);
create unique index if not exists ogh_investment_share_classes_scope_code_uidx on public.ogh_investment_share_classes(company_id,coalesce(subsidiary_id,'00000000-0000-0000-0000-000000000000'::uuid),class_code);


alter table public.ogh_investor_accounts enable row level security;
alter table public.ogh_investment_share_classes enable row level security;
alter table public.ogh_investment_enquiries enable row level security;
alter table public.ogh_investment_transactions enable row level security;
alter table public.ogh_investment_share_ledger enable row level security;

revoke all on public.ogh_investor_accounts,public.ogh_investment_share_classes,public.ogh_investment_enquiries,public.ogh_investment_transactions,public.ogh_investment_share_ledger from anon,authenticated;
grant select,insert,update on public.ogh_investor_accounts to authenticated;
grant select,insert,update,delete on public.ogh_investment_share_classes to authenticated;
grant select,insert,update on public.ogh_investment_enquiries to authenticated;
grant select,insert,update on public.ogh_investment_transactions to authenticated;
grant select,insert on public.ogh_investment_share_ledger to authenticated;
grant select,insert,update,delete on public.ogh_investor_accounts,public.ogh_investment_share_classes,public.ogh_investment_enquiries,public.ogh_investment_transactions,public.ogh_investment_share_ledger to service_role;

drop policy if exists ogh_investor_accounts_owner_select on public.ogh_investor_accounts;
create policy ogh_investor_accounts_owner_select on public.ogh_investor_accounts for select to authenticated using (user_id = (select auth.uid()) or ogh_private.is_group_admin(company_id));
drop policy if exists ogh_investor_accounts_owner_insert on public.ogh_investor_accounts;
create policy ogh_investor_accounts_owner_insert on public.ogh_investor_accounts for insert to authenticated with check (
  user_id = (select auth.uid()) and account_status = 'pending' and kyc_status = 'pending'
  and reviewed_by is null and reviewed_at is null
  and company_id = '6b643edf-ec87-49ef-aa30-07b698df8b95'::uuid
  and lower(contact_email) = lower(coalesce((select auth.jwt())->>'email',''))
);
drop policy if exists ogh_investor_accounts_admin_update on public.ogh_investor_accounts;
create policy ogh_investor_accounts_admin_update on public.ogh_investor_accounts for update to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id));

drop policy if exists ogh_investment_share_classes_public_read on public.ogh_investment_share_classes;
create policy ogh_investment_share_classes_public_read on public.ogh_investment_share_classes for select to authenticated using (
  ogh_private.is_group_admin(company_id)
  or (is_publicly_disclosed = true and status = 'active')
  or exists (select 1 from public.ogh_investment_share_ledger l where l.share_class_id = id and l.user_id = (select auth.uid()))
);
drop policy if exists ogh_investment_share_classes_admin_insert on public.ogh_investment_share_classes;
create policy ogh_investment_share_classes_admin_insert on public.ogh_investment_share_classes for insert to authenticated with check (ogh_private.is_group_admin(company_id));
drop policy if exists ogh_investment_share_classes_admin_update on public.ogh_investment_share_classes;
create policy ogh_investment_share_classes_admin_update on public.ogh_investment_share_classes for update to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id));
drop policy if exists ogh_investment_share_classes_admin_delete on public.ogh_investment_share_classes;
create policy ogh_investment_share_classes_admin_delete on public.ogh_investment_share_classes for delete to authenticated using (ogh_private.is_group_admin(company_id));

drop policy if exists ogh_investment_enquiries_owner_select on public.ogh_investment_enquiries;
create policy ogh_investment_enquiries_owner_select on public.ogh_investment_enquiries for select to authenticated using (user_id = (select auth.uid()) or ogh_private.is_group_admin(company_id));
drop policy if exists ogh_investment_enquiries_owner_insert on public.ogh_investment_enquiries;
create policy ogh_investment_enquiries_owner_insert on public.ogh_investment_enquiries for insert to authenticated with check (
  user_id = (select auth.uid()) and status = 'received' and reviewed_by is null and reviewed_at is null
  and company_id = '6b643edf-ec87-49ef-aa30-07b698df8b95'::uuid
  and exists (select 1 from public.ogh_investor_accounts a where a.id = investor_account_id and a.user_id = (select auth.uid()) and a.account_status <> 'closed')
);
drop policy if exists ogh_investment_enquiries_admin_update on public.ogh_investment_enquiries;
create policy ogh_investment_enquiries_admin_update on public.ogh_investment_enquiries for update to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id));

drop policy if exists ogh_investment_transactions_owner_select on public.ogh_investment_transactions;
create policy ogh_investment_transactions_owner_select on public.ogh_investment_transactions for select to authenticated using (user_id = (select auth.uid()) or ogh_private.is_group_admin(company_id));
drop policy if exists ogh_investment_transactions_owner_insert on public.ogh_investment_transactions;
create policy ogh_investment_transactions_owner_insert on public.ogh_investment_transactions for insert to authenticated with check (
  user_id = (select auth.uid()) and status = 'submitted' and reviewed_by is null and reviewed_at is null
  and exists (select 1 from public.ogh_investor_accounts a where a.id = investor_account_id and a.user_id = (select auth.uid()) and a.account_status = 'active' and a.kyc_status = 'verified')
  and exists (
    select 1 from public.ogh_investment_share_classes c
    where c.id = share_class_id
      and c.company_id = ogh_investment_transactions.company_id
      and c.subsidiary_id is not distinct from ogh_investment_transactions.subsidiary_id
      and c.status = 'active' and c.dealing_enabled
      and c.legal_authority_verified and c.regulatory_authority_verified
  )
);
drop policy if exists ogh_investment_transactions_admin_update on public.ogh_investment_transactions;
create policy ogh_investment_transactions_admin_update on public.ogh_investment_transactions for update to authenticated using (ogh_private.is_group_admin(company_id)) with check (ogh_private.is_group_admin(company_id));

drop policy if exists ogh_investment_share_ledger_owner_select on public.ogh_investment_share_ledger;
create policy ogh_investment_share_ledger_owner_select on public.ogh_investment_share_ledger for select to authenticated using (user_id = (select auth.uid()) or ogh_private.is_group_admin(company_id));
drop policy if exists ogh_investment_share_ledger_admin_insert on public.ogh_investment_share_ledger;
create policy ogh_investment_share_ledger_admin_insert on public.ogh_investment_share_ledger for insert to authenticated with check (ogh_private.is_group_admin(company_id));

create or replace function public.ogh_validate_investment_scope()
returns trigger language plpgsql security invoker set search_path = ''
as $$
declare expected_company uuid; expected_subsidiary uuid;
begin
  if new.subsidiary_id is not null then
    select s.company_id into expected_company from public.subsidiaries s where s.id = new.subsidiary_id;
    if expected_company is null or expected_company <> new.company_id then
      raise exception 'Investment subsidiary does not belong to the specified parent company';
    end if;
  end if;
  if tg_table_name in ('ogh_investment_enquiries','ogh_investment_transactions','ogh_investment_share_ledger') and new.share_class_id is not null then
    select c.company_id,c.subsidiary_id into expected_company,expected_subsidiary
    from public.ogh_investment_share_classes c where c.id = new.share_class_id;
    if expected_company is null or expected_company <> new.company_id or expected_subsidiary is distinct from new.subsidiary_id then
      raise exception 'Share class does not match the selected company and subsidiary';
    end if;
  end if;
  if tg_table_name in ('ogh_investment_enquiries','ogh_investment_transactions','ogh_investment_share_ledger') then
    if not exists (select 1 from public.ogh_investor_accounts a where a.id=new.investor_account_id and a.user_id=new.user_id and a.company_id=new.company_id) then
      raise exception 'Investor account does not match the transaction owner and company';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists ogh_validate_investment_class_scope on public.ogh_investment_share_classes;
create trigger ogh_validate_investment_class_scope before insert or update on public.ogh_investment_share_classes for each row execute function public.ogh_validate_investment_scope();
drop trigger if exists ogh_validate_investment_enquiry_scope on public.ogh_investment_enquiries;
create trigger ogh_validate_investment_enquiry_scope before insert or update on public.ogh_investment_enquiries for each row execute function public.ogh_validate_investment_scope();
drop trigger if exists ogh_validate_investment_transaction_scope on public.ogh_investment_transactions;
create trigger ogh_validate_investment_transaction_scope before insert or update on public.ogh_investment_transactions for each row execute function public.ogh_validate_investment_scope();
drop trigger if exists ogh_validate_investment_ledger_scope on public.ogh_investment_share_ledger;
create trigger ogh_validate_investment_ledger_scope before insert or update on public.ogh_investment_share_ledger for each row execute function public.ogh_validate_investment_scope();

create or replace function public.ogh_guard_investment_settlement()
returns trigger language plpgsql security invoker set search_path = ''
as $
declare available_shares numeric(20,6); class_ok boolean; account_ok boolean;
begin
  if old.status = 'settled' then
    raise exception 'Settled investment transactions are immutable';
  end if;
  if new.status = 'settled' and old.status is distinct from 'settled' then
    if old.status <> 'approved' then raise exception 'A transaction must be approved before settlement'; end if;
    if new.settled_at is null or length(btrim(coalesce(new.settlement_reference,''))) < 6 then
      raise exception 'Settlement timestamp and verifiable settlement reference are required';
    end if;
    perform 1 from public.ogh_investor_accounts a where a.id=new.investor_account_id for update;
    select (a.account_status='active' and a.kyc_status='verified') into account_ok
    from public.ogh_investor_accounts a where a.id=new.investor_account_id and a.user_id=new.user_id;
    if coalesce(account_ok,false) is not true then raise exception 'Investor account is not active and verified at settlement'; end if;
    select (c.status='active' and c.dealing_enabled and c.legal_authority_verified and c.regulatory_authority_verified)
    into class_ok from public.ogh_investment_share_classes c
    where c.id=new.share_class_id and c.company_id=new.company_id and c.subsidiary_id is not distinct from new.subsidiary_id;
    if coalesce(class_ok,false) is not true then raise exception 'Share class is not authorised for dealing'; end if;
    if new.side='sell' then
      select coalesce(sum(l.quantity_delta),0) into available_shares
      from public.ogh_investment_share_ledger l
      where l.user_id=new.user_id and l.company_id=new.company_id
        and l.subsidiary_id is not distinct from new.subsidiary_id and l.share_class_id=new.share_class_id;
      if available_shares < new.quantity then raise exception 'Insufficient verified share balance to settle this sale'; end if;
    end if;
  end if;
  return new;
end;
$;
drop trigger if exists ogh_guard_investment_settlement on public.ogh_investment_transactions;
create trigger ogh_guard_investment_settlement before update on public.ogh_investment_transactions for each row execute function public.ogh_guard_investment_settlement();

create or replace function public.ogh_post_settled_investment_transaction()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if new.status = 'settled' and old.status is distinct from 'settled' then
    insert into public.ogh_investment_share_ledger (
      transaction_id,company_id,subsidiary_id,investor_account_id,user_id,
      share_class_id,quantity_delta,currency_code,settlement_reference,posted_by
    ) values (
      new.id,new.company_id,new.subsidiary_id,new.investor_account_id,new.user_id,
      new.share_class_id,case when new.side='buy' then new.quantity else -new.quantity end,
      new.currency_code,new.settlement_reference,(select auth.uid())
    );
  end if;
  return new;
end;
$$;
drop trigger if exists ogh_post_settled_investment_transaction on public.ogh_investment_transactions;
create trigger ogh_post_settled_investment_transaction after update of status on public.ogh_investment_transactions for each row execute function public.ogh_post_settled_investment_transaction();

create or replace view public.ogh_investor_holdings with (security_invoker = true) as
select l.user_id,l.company_id,l.subsidiary_id,l.investor_account_id,l.share_class_id,
       c.class_code,c.class_name,c.currency_code,sum(l.quantity_delta) as shares_held,
       max(l.posted_at) as last_updated
from public.ogh_investment_share_ledger l
join public.ogh_investment_share_classes c on c.id=l.share_class_id
group by l.user_id,l.company_id,l.subsidiary_id,l.investor_account_id,l.share_class_id,c.class_code,c.class_name,c.currency_code
having sum(l.quantity_delta) <> 0;
grant select on public.ogh_investor_holdings to authenticated;
