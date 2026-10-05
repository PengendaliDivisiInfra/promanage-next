-- 023_progress_history_trigger.sql
-- Layer 6 Tracking: auto-log trigger + backfill
-- Bagian B: function + trigger + backfill

CREATE OR REPLACE FUNCTION public.log_progress_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
BEGIN
  IF NEW.progress_pct IS DISTINCT FROM OLD.progress_pct THEN
    INSERT INTO public.progress_history(
      task_id, project_id, progress_pct, recorded_by, source
    ) VALUES (
      NEW.id, NEW.project_id, NEW.progress_pct, auth.uid(), 'auto'
    );
  END IF;
  RETURN NEW;
END;
$func$;

DROP TRIGGER IF EXISTS trg_log_progress_change ON public.tasks;
CREATE TRIGGER trg_log_progress_change
  AFTER UPDATE OF progress_pct ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.log_progress_change();