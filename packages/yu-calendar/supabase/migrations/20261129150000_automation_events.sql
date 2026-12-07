-- Applied manually through the Supabase Dashboard SQL Editor on 2026-12-07.
-- Reconcile remote migration history before running Supabase CLI migrations.
ALTER TABLE public.yu_calendar
  ADD COLUMN IF NOT EXISTS automation_key text;

-- Preserve calendar CRUD while removing unrelated table privileges and protecting the marker.
REVOKE ALL PRIVILEGES ON TABLE public.yu_calendar FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE ON TABLE public.yu_calendar TO anon, authenticated;
GRANT INSERT (id, title, start, "end", "extendedProps")
  ON TABLE public.yu_calendar TO anon, authenticated;
GRANT UPDATE (id, title, start, "end", "extendedProps")
  ON TABLE public.yu_calendar TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.upsert_automation_event(
  p_id uuid,
  p_automation_key text,
  p_title text,
  p_start timestamptz,
  p_end timestamptz,
  p_extended_props jsonb
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE
  affected_rows integer;
  automation_kind text;
  automation_date text;
BEGIN
  IF p_id IS NULL OR p_automation_key IS NULL OR p_start IS NULL
    OR p_extended_props IS NULL THEN
    RAISE EXCEPTION 'Invalid automation event';
  END IF;

  automation_kind := split_part(p_automation_key, ':', 1);
  automation_date := split_part(p_automation_key, ':', 2);

  IF automation_kind NOT IN ('news', 'melon')
    OR automation_date !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    OR automation_kind || ':' || automation_date <> p_automation_key
    OR automation_date <> to_char(p_start AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD')
    OR p_title IS NULL OR btrim(p_title) = ''
    OR jsonb_typeof(p_extended_props) <> 'object' THEN
    RAISE EXCEPTION 'Invalid automation event';
  END IF;

  INSERT INTO public.yu_calendar AS current_row
    (id, title, start, "end", "extendedProps", automation_key)
  VALUES
    (p_id, p_title, p_start, p_end, p_extended_props, p_automation_key)
  ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    start = EXCLUDED.start,
    "end" = EXCLUDED."end",
    "extendedProps" =
      CASE
        WHEN jsonb_typeof(current_row."extendedProps") = 'object'
          THEN current_row."extendedProps"
        ELSE '{}'::jsonb
      END || EXCLUDED."extendedProps"
  WHERE current_row.automation_key = EXCLUDED.automation_key;

  GET DIAGNOSTICS affected_rows = ROW_COUNT;
  RETURN affected_rows = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_automation_event(
  uuid, text, text, timestamptz, timestamptz, jsonb
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_automation_event(
  uuid, text, text, timestamptz, timestamptz, jsonb
) TO service_role;
