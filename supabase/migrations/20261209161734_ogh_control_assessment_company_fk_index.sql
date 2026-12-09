-- Index the composite control/company foreign key used by assessment history.
create index ogh_control_assessments_control_company_idx on public.ogh_control_assessments(control_id, company_id);
