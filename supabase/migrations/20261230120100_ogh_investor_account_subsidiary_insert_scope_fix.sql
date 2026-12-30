-- Keep investor account creation restricted to the selected active subsidiary.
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
