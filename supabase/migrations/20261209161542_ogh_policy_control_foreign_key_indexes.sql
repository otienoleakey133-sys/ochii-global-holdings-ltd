-- Cover foreign keys used by policy, risk, control and assessment registers.
create index ogh_corporate_policies_created_by_idx on public.ogh_corporate_policies(created_by) where created_by is not null;
create index ogh_enterprise_risks_created_by_idx on public.ogh_enterprise_risks(created_by) where created_by is not null;
create index ogh_internal_controls_created_by_idx on public.ogh_internal_controls(created_by) where created_by is not null;
create index ogh_control_assessments_assessed_by_idx on public.ogh_control_assessments(assessed_by);
create index ogh_control_assessments_company_idx on public.ogh_control_assessments(company_id);
