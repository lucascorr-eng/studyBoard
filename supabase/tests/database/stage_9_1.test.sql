begin;
set search_path = extensions, public;
select extensions.plan(24);

select has_table('public', 'profiles', 'profiles exists');
select has_table('public', 'user_preferences', 'user_preferences exists');
select has_table('public', 'monthly_goals', 'monthly_goals exists');
select has_table('public', 'important_dates', 'important_dates exists');
select has_table('public', 'tasks', 'tasks exists');
select has_table('public', 'daily_checklist_items', 'daily_checklist_items exists');
select has_table('public', 'focus_sessions', 'focus_sessions exists');

select policies_are('public', 'tasks', array[
  'tasks_delete_own', 'tasks_insert_own', 'tasks_select_own', 'tasks_update_own'
], 'tasks has four owner-only policies');

select policies_are('public', 'focus_sessions', array[
  'focus_sessions_delete_own', 'focus_sessions_insert_own', 'focus_sessions_select_own', 'focus_sessions_update_own'
], 'focus_sessions has four owner-only policies');

select has_index('public', 'monthly_goals', 'monthly_goals_user_month_idx', 'monthly query index exists');
select has_index('public', 'tasks', 'tasks_user_week_idx', 'weekly task query index exists');
select has_index('public', 'focus_sessions', 'focus_sessions_user_interval_idx', 'focus interval index exists');

select is(
  (select count(*)::integer from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relname in ('profiles', 'user_preferences', 'monthly_goals', 'important_dates', 'tasks', 'daily_checklist_items', 'focus_sessions')
     and c.relrowsecurity and c.relforcerowsecurity),
  7,
  'RLS is enabled and forced on every user table'
);

set local role postgres;
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'owner@example.test', '', now(), '{}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '20000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'intruder@example.test', '', now(), '{}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '30000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'third@example.test', '', now(), '{}', '{}', now(), now());

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
insert into public.profiles (id, display_name) values ('10000000-0000-0000-0000-000000000001', 'Owner');
insert into public.user_preferences (user_id, display_name) values ('10000000-0000-0000-0000-000000000001', 'Owner');
insert into public.monthly_goals (id, user_id, month, text) values ('10000000-0000-0000-0001-000000000001', '10000000-0000-0000-0000-000000000001', '2026-08-01', 'Goal');
insert into public.important_dates (id, user_id, title, date, priority) values ('10000000-0000-0000-0002-000000000001', '10000000-0000-0000-0000-000000000001', 'Date', '2026-08-09', 'MEDIUM');
insert into public.tasks (id, user_id, title, due_date, priority, week_start_date) values ('10000000-0000-0000-0003-000000000001', '10000000-0000-0000-0000-000000000001', 'Task', '2026-08-09', 'HIGH', '2026-08-09');
insert into public.daily_checklist_items (id, user_id, date, text) values ('10000000-0000-0000-0004-000000000001', '10000000-0000-0000-0000-000000000001', '2026-08-09', 'Checklist');
insert into public.focus_sessions (id, user_id, mode, started_at, ended_at, duration_seconds, time_zone) values ('10000000-0000-0000-0005-000000000001', '10000000-0000-0000-0000-000000000001', 'POMODORO', '2026-08-09T12:00:00Z', '2026-08-09T12:25:00Z', 1500, 'America/Sao_Paulo');

select is(
  (select count(*) from (
    select id::text from public.profiles where id = '10000000-0000-0000-0000-000000000001'
    union all select user_id::text from public.user_preferences where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.monthly_goals where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.important_dates where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.tasks where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.daily_checklist_items where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.focus_sessions where user_id = '10000000-0000-0000-0000-000000000001'
  ) records),
  7::bigint,
  'owner reads all own records'
);

select set_config('request.jwt.claim.sub', '20000000-0000-0000-0000-000000000002', true);
select is(
  (select count(*) from (
    select id::text from public.profiles union all select user_id::text from public.user_preferences
    union all select id::text from public.monthly_goals union all select id::text from public.important_dates
    union all select id::text from public.tasks union all select id::text from public.daily_checklist_items
    union all select id::text from public.focus_sessions
  ) records),
  0::bigint,
  'another user cannot read owner records'
);

select throws_ok($$insert into public.profiles (id, display_name) values ('30000000-0000-0000-0000-000000000003', 'Blocked')$$, '42501', null, 'cross-user profile insert is denied');
select throws_ok($$insert into public.user_preferences (user_id, display_name) values ('30000000-0000-0000-0000-000000000003', 'Blocked')$$, '42501', null, 'cross-user preferences insert is denied');
select throws_ok($$insert into public.monthly_goals (id, user_id, month, text) values ('20000000-0000-0000-0001-000000000002', '10000000-0000-0000-0000-000000000001', '2026-08-01', 'Blocked')$$, '42501', null, 'cross-user goal insert is denied');
select throws_ok($$insert into public.important_dates (id, user_id, title, date, priority) values ('20000000-0000-0000-0002-000000000002', '10000000-0000-0000-0000-000000000001', 'Blocked', '2026-08-09', 'LOW')$$, '42501', null, 'cross-user important date insert is denied');
select throws_ok($$insert into public.tasks (id, user_id, title, due_date, priority, week_start_date) values ('20000000-0000-0000-0003-000000000002', '10000000-0000-0000-0000-000000000001', 'Blocked', '2026-08-09', 'LOW', '2026-08-09')$$, '42501', null, 'cross-user task insert is denied');
select throws_ok($$insert into public.daily_checklist_items (id, user_id, date, text) values ('20000000-0000-0000-0004-000000000002', '10000000-0000-0000-0000-000000000001', '2026-08-09', 'Blocked')$$, '42501', null, 'cross-user checklist insert is denied');
select throws_ok($$insert into public.focus_sessions (id, user_id, mode, started_at, ended_at, duration_seconds, time_zone) values ('20000000-0000-0000-0005-000000000002', '10000000-0000-0000-0000-000000000001', 'STOPWATCH', '2026-08-09T12:00:00Z', '2026-08-09T12:01:00Z', 60, 'UTC')$$, '42501', null, 'cross-user focus insert is denied');

update public.profiles set display_name = 'Compromised';
update public.user_preferences set display_name = 'Compromised';
update public.monthly_goals set text = 'Compromised';
update public.important_dates set title = 'Compromised';
update public.tasks set title = 'Compromised';
update public.daily_checklist_items set text = 'Compromised';
update public.focus_sessions set duration_seconds = 1;
set local role postgres;
select is(
  (select count(*) from (
    select id::text from public.profiles where display_name = 'Compromised'
    union all select user_id::text from public.user_preferences where display_name = 'Compromised'
    union all select id::text from public.monthly_goals where text = 'Compromised'
    union all select id::text from public.important_dates where title = 'Compromised'
    union all select id::text from public.tasks where title = 'Compromised'
    union all select id::text from public.daily_checklist_items where text = 'Compromised'
    union all select id::text from public.focus_sessions where duration_seconds = 1
  ) changed),
  0::bigint,
  'cross-user updates affect no records'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '20000000-0000-0000-0000-000000000002', true);
delete from public.profiles; delete from public.user_preferences; delete from public.monthly_goals;
delete from public.important_dates; delete from public.tasks; delete from public.daily_checklist_items; delete from public.focus_sessions;
set local role postgres;
select is(
  (select count(*) from (
    select id::text from public.profiles where id = '10000000-0000-0000-0000-000000000001'
    union all select user_id::text from public.user_preferences where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.monthly_goals where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.important_dates where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.tasks where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.daily_checklist_items where user_id = '10000000-0000-0000-0000-000000000001'
    union all select id::text from public.focus_sessions where user_id = '10000000-0000-0000-0000-000000000001'
  ) records),
  7::bigint,
  'cross-user deletes affect no records'
);

select * from extensions.finish();
rollback;
