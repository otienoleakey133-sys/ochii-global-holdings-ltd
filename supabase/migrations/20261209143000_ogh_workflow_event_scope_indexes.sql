-- OGH workflow-event indexes
-- Migration applied to Supabase after security/performance advisor review.
CREATE INDEX IF NOT EXISTS ogh_workflow_events_company_created_idx
  ON public.ogh_workflow_events (company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS ogh_workflow_events_subsidiary_created_idx
  ON public.ogh_workflow_events (subsidiary_id, created_at DESC)
  WHERE subsidiary_id IS NOT NULL;
