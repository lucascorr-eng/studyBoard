begin;
set search_path = extensions, public;
select extensions.plan(21);

select has_function('public','apply_sync_operation',array['uuid','text','text','uuid','timestamp with time zone','jsonb','jsonb'],'transactional sync RPC exists');
select policies_are('public','sync_operations',array['sync_operations_insert_own','sync_operations_select_own'],'sync ledger is isolated by owner');

set local role postgres;
insert into auth.users (instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at) values
('00000000-0000-0000-0000-000000000000','91000000-0000-4000-8000-000000000001','authenticated','authenticated','sync-a@example.test','',now(),'{}','{}',now(),now()),
('00000000-0000-0000-0000-000000000000','92000000-0000-4000-8000-000000000002','authenticated','authenticated','sync-b@example.test','',now(),'{}','{}',now(),now());

set local role authenticated;
select set_config('request.jwt.claim.sub','91000000-0000-4000-8000-000000000001',true);

select is((public.apply_sync_operation('a1000000-0000-4000-8000-000000000001','monthly-goals','create','a1100000-0000-4000-8000-000000000001',null,null,'{"month":"2026-08","text":"Meta","completed":false}')->>'status'),'APPLIED','creates monthly goal');
select is((public.apply_sync_operation('a2000000-0000-4000-8000-000000000002','important-dates','create','a2100000-0000-4000-8000-000000000002',null,null,'{"title":"Prova","date":"2026-08-20","priority":"HIGH"}')->>'status'),'APPLIED','creates important date');
select is((public.apply_sync_operation('a3000000-0000-4000-8000-000000000003','tasks','create','a3100000-0000-4000-8000-000000000003',null,null,'{"title":"Tarefa","dueDate":"2026-08-20","status":"PENDING","priority":"MEDIUM","weekStartDate":"2026-08-16"}')->>'status'),'APPLIED','creates task');
select is((public.apply_sync_operation('a4000000-0000-4000-8000-000000000004','daily-checklist','create','a4100000-0000-4000-8000-000000000004',null,null,'{"date":"2026-08-20","text":"Revisar","completed":false}')->>'status'),'APPLIED','creates checklist item');
select is((public.apply_sync_operation('a5000000-0000-4000-8000-000000000005','focus-sessions','create','a5100000-0000-4000-8000-000000000005',null,null,'{"mode":"STOPWATCH","startedAt":"2026-08-20T10:00:00Z","endedAt":"2026-08-20T10:10:00Z","durationSeconds":600,"timeZone":"UTC"}')->>'status'),'APPLIED','creates focus session');
select is((public.apply_sync_operation('a6000000-0000-4000-8000-000000000006','user-preferences','create','91000000-0000-4000-8000-000000000001',null,null,'{"displayName":"Aluno","theme":"SYSTEM","dailyFocusGoalMinutes":120,"pomodoroWorkMinutes":25,"pomodoroShortBreakMinutes":5,"pomodoroLongBreakMinutes":15,"pomodoroLongBreakEvery":4,"timeZone":"UTC"}')->>'status'),'APPLIED','creates preferences');

select is((public.apply_sync_operation('a3000000-0000-4000-8000-000000000003','tasks','create','a3100000-0000-4000-8000-000000000003',null,null,'{}')->>'status'),'DUPLICATE','same operation id is idempotent');
select is((select count(*) from public.tasks where id='a3100000-0000-4000-8000-000000000003'),1::bigint,'duplicate operation has no additional effect');

select is((public.apply_sync_operation('b1000000-0000-4000-8000-000000000001','tasks','update','a3100000-0000-4000-8000-000000000003',(select updated_at from public.tasks where id='a3100000-0000-4000-8000-000000000003'),(select to_jsonb(t) from public.tasks t where id='a3100000-0000-4000-8000-000000000003'),'{"title":"Atualizada","dueDate":"2026-08-21","status":"DOING","priority":"HIGH","weekStartDate":"2026-08-16"}')->>'status'),'APPLIED','updates from current base version');
select is((public.apply_sync_operation('b2000000-0000-4000-8000-000000000002','tasks','update','a3100000-0000-4000-8000-000000000003','2020-01-01T00:00:00Z','{"title":"Antiga"}','{"title":"Local","dueDate":"2026-08-22","status":"DONE","priority":"LOW","weekStartDate":"2026-08-16"}')->>'status'),'CONFLICT','stale updated_at produces conflict');
select is((public.apply_sync_operation('b2000000-0000-4000-8000-000000000002','tasks','update','a3100000-0000-4000-8000-000000000003','2020-01-01T00:00:00Z',null,null)->>'status'),'DUPLICATE','conflict result is also idempotent');
select is((select result->>'remote' is not null from public.sync_operations where operation_id='b2000000-0000-4000-8000-000000000002'),true,'conflict persists remote version');

select is((public.apply_sync_operation('b3000000-0000-4000-8000-000000000003','tasks','update','b3100000-0000-4000-8000-000000000003',now(),null,'{}')->>'status'),'REMOTE_DELETED','missing remote record is explicit');
select is((public.apply_sync_operation('b4000000-0000-4000-8000-000000000004','daily-checklist','delete','a4100000-0000-4000-8000-000000000004',(select updated_at from public.daily_checklist_items where id='a4100000-0000-4000-8000-000000000004'),(select to_jsonb(t) from public.daily_checklist_items t where id='a4100000-0000-4000-8000-000000000004'),null)->>'status'),'APPLIED','deletes from current base version');
select is((select count(*) from public.daily_checklist_items where id='a4100000-0000-4000-8000-000000000004'),0::bigint,'delete removes exactly one record');

select set_config('request.jwt.claim.sub','92000000-0000-4000-8000-000000000002',true);
select is((select count(*) from public.sync_operations),0::bigint,'second user cannot read first user ledger');
select is((public.apply_sync_operation('c1000000-0000-4000-8000-000000000001','tasks','update','a3100000-0000-4000-8000-000000000003',now(),null,'{}')->>'status'),'REMOTE_DELETED','second user cannot mutate first user record');

select set_config('request.jwt.claim.sub','91000000-0000-4000-8000-000000000001',true);
select throws_ok($$select public.apply_sync_operation('d1000000-0000-4000-8000-000000000001','tasks','create','d1100000-0000-4000-8000-000000000001',null,null,'{"title":"Inválida","dueDate":"x","status":"PENDING","priority":"LOW","weekStartDate":"2026-08-16"}')$$,null,null,'invalid mutation fails atomically');
select is((select count(*) from public.sync_operations where operation_id='d1000000-0000-4000-8000-000000000001'),0::bigint,'failed mutation leaves no ledger effect');

select * from extensions.finish();
rollback;
