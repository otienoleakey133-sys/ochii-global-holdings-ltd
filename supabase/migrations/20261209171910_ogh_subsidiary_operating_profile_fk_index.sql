-- Cover the composite subsidiary/company foreign key on operating profiles.
create index ogh_subsidiary_operating_profiles_sub_company_idx
  on public.ogh_subsidiary_operating_profiles(subsidiary_id, company_id);
