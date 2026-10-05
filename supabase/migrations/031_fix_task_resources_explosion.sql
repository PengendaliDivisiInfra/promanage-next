-- 031: fix task_resources explosion untuk sample project
-- Root cause: trigger ON CONFLICT gagal saat manual insert dari SQL
-- Solusi: disable trigger → insert → enable + manual sync

ALTER TABLE task_resources DISABLE TRIGGER trg_task_resources_sync;

INSERT INTO task_resources (task_id, project_id, hsd_id, component_type, coefficient, volume, total_native, native_unit, created_at)
SELECT t.id, t.project_id, ac.hsd_id, ac.component_type, ac.coefficient,
  t.volume, t.volume * ac.coefficient, COALESCE(mh.unit, '-'), now()
FROM tasks t
JOIN ahsp_components ac ON ac.ahsp_id = t.ahsp_id
LEFT JOIN master_hsd mh ON mh.id = ac.hsd_id
WHERE t.project_id = '50320ee4-ef70-49ae-9bd6-4f860058a161'
  AND t.is_summary = false
  AND t.ahsp_id IS NOT NULL
  AND t.volume > 0
  AND NOT EXISTS (SELECT 1 FROM task_resources tr WHERE tr.task_id = t.id);

ALTER TABLE task_resources ENABLE TRIGGER trg_task_resources_sync;

INSERT INTO assignments (task_id, resource_id, units, work_hours, source)
SELECT DISTINCT ON (tr.task_id, r.id)
  tr.task_id, r.id, tr.total_native, 0, 'ahsp_auto'
FROM task_resources tr
JOIN tasks t ON t.id = tr.task_id
JOIN resources r ON r.project_id = t.project_id AND r.hsd_id = tr.hsd_id
WHERE t.project_id = '50320ee4-ef70-49ae-9bd6-4f860058a161'
  AND t.is_summary = false
ON CONFLICT (task_id, resource_id) DO UPDATE
  SET units = EXCLUDED.units, work_hours = EXCLUDED.work_hours, updated_at = now()
WHERE public.assignments.source = 'ahsp_auto';

UPDATE tasks SET resource_exploded_at = now()
WHERE project_id = '50320ee4-ef70-49ae-9bd6-4f860058a161'
  AND is_summary = false AND volume > 0 AND ahsp_id IS NOT NULL;