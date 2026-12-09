-- OGH single-operator operational foundation
-- Migration applied to Supabase: 20261209142804_ogh_single_operator_operational_audit_foundation
-- Adds immutable workflow-event history, automatic audit capture and updated_at triggers.
-- No company, director, shareholder, legal or financial business records are seeded.

CREATE TABLE IF NOT EXISTS public.ogh_workflow_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  subsidiary_id uuid NULL REFERENCES public.subsidiaries(id) ON DELETE RESTRICT,
  actor_id uuid NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('record_created','status_changed','record_updated','record_deleted')),
  previous_status text NULL,
  new_status text NULL,
  changed_fields text[] NOT NULL DEFAULT ARRAY[]::text[],
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ogh_workflow_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.ogh_workflow_events FROM anon, authenticated;
GRANT SELECT ON TABLE public.ogh_workflow_events TO authenticated;

DROP POLICY IF EXISTS ogh_workflow_events_group_admin_read ON public.ogh_workflow_events;
CREATE POLICY ogh_workflow_events_group_admin_read
  ON public.ogh_workflow_events FOR SELECT TO authenticated
  USING (ogh_private.is_group_admin(company_id));

CREATE OR REPLACE FUNCTION ogh_private.capture_ogh_operational_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE
  v_old jsonb := '{}'::jsonb;
  v_new jsonb := '{}'::jsonb;
  v_row jsonb;
  v_company_id uuid;
  v_subsidiary_id uuid;
  v_entity_id uuid;
  v_actor_id uuid;
  v_event_type text;
  v_previous_status text;
  v_new_status text;
  v_changed_fields text[] := ARRAY[]::text[];
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_new := to_jsonb(NEW);
    v_row := v_new;
    v_event_type := 'record_created';
    v_new_status := v_new ->> 'status';
    SELECT COALESCE(array_agg(k ORDER BY k), ARRAY[]::text[])
      INTO v_changed_fields FROM jsonb_object_keys(v_new) AS x(k);
  ELSIF TG_OP = 'UPDATE' THEN
    v_old := to_jsonb(OLD);
    v_new := to_jsonb(NEW);
    v_row := v_new;
    v_previous_status := v_old ->> 'status';
    v_new_status := v_new ->> 'status';
    SELECT COALESCE(array_agg(k ORDER BY k), ARRAY[]::text[])
      INTO v_changed_fields
      FROM jsonb_object_keys(v_old || v_new) AS x(k)
      WHERE v_old -> k IS DISTINCT FROM v_new -> k;
    IF v_previous_status IS DISTINCT FROM v_new_status THEN
      v_event_type := 'status_changed';
    ELSE
      v_event_type := 'record_updated';
    END IF;
  ELSE
    v_old := to_jsonb(OLD);
    v_row := v_old;
    v_event_type := 'record_deleted';
    v_previous_status := v_old ->> 'status';
    SELECT COALESCE(array_agg(k ORDER BY k), ARRAY[]::text[])
      INTO v_changed_fields FROM jsonb_object_keys(v_old) AS x(k);
  END IF;

  v_company_id := COALESCE(
    NULLIF(v_row ->> 'company_id', '')::uuid,
    CASE WHEN TG_TABLE_NAME = 'companies' THEN NULLIF(v_row ->> 'id', '')::uuid ELSE NULL END
  );
  v_subsidiary_id := NULLIF(v_row ->> 'subsidiary_id', '')::uuid;
  v_entity_id := NULLIF(v_row ->> 'id', '')::uuid;
  v_actor_id := auth.uid();

  IF v_company_id IS NULL OR v_entity_id IS NULL THEN
    RAISE EXCEPTION 'OGH audit context missing company_id or entity id for %.%', TG_TABLE_SCHEMA, TG_TABLE_NAME;
  END IF;

  INSERT INTO public.audit_logs
    (company_id, subsidiary_id, actor_id, action, entity_type, entity_id, details)
  VALUES
    (v_company_id, v_subsidiary_id, v_actor_id, TG_OP, TG_TABLE_NAME, v_entity_id,
     jsonb_build_object(
       'event_type', v_event_type,
       'changed_fields', to_jsonb(v_changed_fields),
       'before', CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN v_old ELSE NULL END,
       'after', CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN v_new ELSE NULL END
     ));

  IF TG_OP = 'INSERT' OR TG_OP = 'DELETE'
     OR (TG_OP = 'UPDATE' AND v_previous_status IS DISTINCT FROM v_new_status) THEN
    INSERT INTO public.ogh_workflow_events
      (company_id, subsidiary_id, actor_id, entity_type, entity_id, event_type,
       previous_status, new_status, changed_fields, details)
    VALUES
      (v_company_id, v_subsidiary_id, v_actor_id, TG_TABLE_NAME, v_entity_id,
       v_event_type, v_previous_status, v_new_status, v_changed_fields,
       jsonb_build_object(
         'before', CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN v_old ELSE NULL END,
         'after', CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN v_new ELSE NULL END
       ));
  END IF;

  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION ogh_private.capture_ogh_operational_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS ogh_audit_subsidiaries ON public.subsidiaries;
CREATE TRIGGER ogh_audit_subsidiaries AFTER INSERT OR UPDATE OR DELETE ON public.subsidiaries FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_departments ON public.departments;
CREATE TRIGGER ogh_audit_departments AFTER INSERT OR UPDATE OR DELETE ON public.departments FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_corporate_phases ON public.ogh_corporate_phases;
CREATE TRIGGER ogh_audit_corporate_phases AFTER INSERT OR UPDATE OR DELETE ON public.ogh_corporate_phases FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_corporate_workstreams ON public.ogh_corporate_workstreams;
CREATE TRIGGER ogh_audit_corporate_workstreams AFTER INSERT OR UPDATE OR DELETE ON public.ogh_corporate_workstreams FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_corporate_milestones ON public.ogh_corporate_milestones;
CREATE TRIGGER ogh_audit_corporate_milestones AFTER INSERT OR UPDATE OR DELETE ON public.ogh_corporate_milestones FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_corporate_evidence ON public.ogh_corporate_evidence;
CREATE TRIGGER ogh_audit_corporate_evidence AFTER INSERT OR UPDATE OR DELETE ON public.ogh_corporate_evidence FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_board_members ON public.ogh_board_members;
CREATE TRIGGER ogh_audit_board_members AFTER INSERT OR UPDATE OR DELETE ON public.ogh_board_members FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_board_committees ON public.ogh_board_committees;
CREATE TRIGGER ogh_audit_board_committees AFTER INSERT OR UPDATE OR DELETE ON public.ogh_board_committees FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_board_committee_members ON public.ogh_board_committee_members;
CREATE TRIGGER ogh_audit_board_committee_members AFTER INSERT OR UPDATE OR DELETE ON public.ogh_board_committee_members FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_board_meetings ON public.ogh_board_meetings;
CREATE TRIGGER ogh_audit_board_meetings AFTER INSERT OR UPDATE OR DELETE ON public.ogh_board_meetings FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_board_resolutions ON public.ogh_board_resolutions;
CREATE TRIGGER ogh_audit_board_resolutions AFTER INSERT OR UPDATE OR DELETE ON public.ogh_board_resolutions FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_share_capital_classes ON public.ogh_share_capital_classes;
CREATE TRIGGER ogh_audit_share_capital_classes AFTER INSERT OR UPDATE OR DELETE ON public.ogh_share_capital_classes FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_share_capital_events ON public.ogh_share_capital_events;
CREATE TRIGGER ogh_audit_share_capital_events AFTER INSERT OR UPDATE OR DELETE ON public.ogh_share_capital_events FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();
DROP TRIGGER IF EXISTS ogh_audit_shareholder_register ON public.ogh_shareholder_register;
CREATE TRIGGER ogh_audit_shareholder_register AFTER INSERT OR UPDATE OR DELETE ON public.ogh_shareholder_register FOR EACH ROW EXECUTE FUNCTION ogh_private.capture_ogh_operational_change();

DROP TRIGGER IF EXISTS ogh_touch_corporate_phases ON public.ogh_corporate_phases;
CREATE TRIGGER ogh_touch_corporate_phases BEFORE UPDATE ON public.ogh_corporate_phases FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_corporate_workstreams ON public.ogh_corporate_workstreams;
CREATE TRIGGER ogh_touch_corporate_workstreams BEFORE UPDATE ON public.ogh_corporate_workstreams FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_corporate_milestones ON public.ogh_corporate_milestones;
CREATE TRIGGER ogh_touch_corporate_milestones BEFORE UPDATE ON public.ogh_corporate_milestones FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_corporate_evidence ON public.ogh_corporate_evidence;
CREATE TRIGGER ogh_touch_corporate_evidence BEFORE UPDATE ON public.ogh_corporate_evidence FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_board_members ON public.ogh_board_members;
CREATE TRIGGER ogh_touch_board_members BEFORE UPDATE ON public.ogh_board_members FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_board_committees ON public.ogh_board_committees;
CREATE TRIGGER ogh_touch_board_committees BEFORE UPDATE ON public.ogh_board_committees FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_board_meetings ON public.ogh_board_meetings;
CREATE TRIGGER ogh_touch_board_meetings BEFORE UPDATE ON public.ogh_board_meetings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_board_resolutions ON public.ogh_board_resolutions;
CREATE TRIGGER ogh_touch_board_resolutions BEFORE UPDATE ON public.ogh_board_resolutions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_share_capital_classes ON public.ogh_share_capital_classes;
CREATE TRIGGER ogh_touch_share_capital_classes BEFORE UPDATE ON public.ogh_share_capital_classes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_share_capital_events ON public.ogh_share_capital_events;
CREATE TRIGGER ogh_touch_share_capital_events BEFORE UPDATE ON public.ogh_share_capital_events FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS ogh_touch_shareholder_register ON public.ogh_shareholder_register;
CREATE TRIGGER ogh_touch_shareholder_register BEFORE UPDATE ON public.ogh_shareholder_register FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
