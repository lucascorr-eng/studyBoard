-- The original RPC is security-invoker and writes its run status before any
-- record. Keeping this column as checked text avoids an implicit enum/text
-- CASE coercion at runtime while preserving the same allowed state machine.
alter table public.local_import_runs
  alter column status type text using status::text;
alter table public.local_import_runs
  add constraint local_import_runs_status_check check (status in ('PLANNED', 'IMPORTING', 'COMPLETED', 'PARTIALLY_FAILED', 'SOURCE_CHANGED'));
