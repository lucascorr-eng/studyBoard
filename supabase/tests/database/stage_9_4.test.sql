begin;
set search_path = extensions, public;
select extensions.plan(13);

select has_table('public', 'local_import_runs', 'import runs table exists');
select has_table('public', 'local_import_records', 'import provenance ledger exists');
select has_index('public', 'local_import_runs', 'local_import_runs_user_updated_idx', 'runs are indexed by owner and recency');
select has_index('public', 'local_import_records', 'local_import_records_user_collection_idx', 'ledger is indexed by owner and collection');
select policies_are('public', 'local_import_runs', array['local_import_runs_insert_own', 'local_import_runs_select_own', 'local_import_runs_update_own'], 'runs have owner-only policies');
select policies_are('public', 'local_import_records', array['local_import_records_insert_own', 'local_import_records_select_own'], 'ledger has owner-only policies');
select has_function('public', 'import_local_batch', array['text', 'jsonb'], 'batch RPC exists');
select has_function('public', 'finalize_local_import_run', array['text', 'public.local_import_run_status'], 'finalization RPC exists');

set local role postgres;
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values ('00000000-0000-0000-0000-000000000000', '90000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'import-owner@example.test', '', now(), '{}', '{}', now(), now());

set local role authenticated;
select set_config('request.jwt.claim.sub', '90000000-0000-0000-0000-000000000001', true);
select is(
  (select status from public.import_local_batch('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', jsonb_build_array(jsonb_build_object('collection', 'tasks', 'source_id', 'source-task-1', 'source_fingerprint', 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb', 'target_id', '90000000-0000-4000-8000-000000000001', 'payload', jsonb_build_object('title', 'Import task', 'dueDate', '2026-08-09', 'status', 'PENDING', 'priority', 'HIGH', 'weekStartDate', '2026-08-09'))))),
  'IMPORTED',
  'RPC imports a valid record for the authenticated identity'
);
select is((select count(*) from public.tasks where id = '90000000-0000-4000-8000-000000000001'), 1::bigint, 'RPC assigns the record to the authenticated identity');
select is(
  (select status from public.import_local_batch('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', jsonb_build_array(jsonb_build_object('collection', 'tasks', 'source_id', 'source-task-1', 'source_fingerprint', 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb', 'target_id', '90000000-0000-4000-8000-000000000001', 'payload', jsonb_build_object('title', 'Import task', 'dueDate', '2026-08-09', 'status', 'PENDING', 'priority', 'HIGH', 'weekStartDate', '2026-08-09'))))),
  'DUPLICATE',
  'repeating the same source is idempotent'
);
select is((select count(*) from public.tasks where id = '90000000-0000-4000-8000-000000000001'), 1::bigint, 'idempotent retry does not duplicate the target record');
select is((select status from public.local_import_runs where inventory_hash = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'), 'IMPORTING', 'RPC persists the import checkpoint');

select * from extensions.finish();
rollback;
