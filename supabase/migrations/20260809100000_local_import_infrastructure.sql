create type public.local_import_run_status as enum ('PLANNED', 'IMPORTING', 'COMPLETED', 'PARTIALLY_FAILED', 'SOURCE_CHANGED');

create table public.local_import_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  inventory_hash text not null check (inventory_hash ~ '^[a-f0-9]{64}$'),
  status public.local_import_run_status not null default 'PLANNED',
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  unique (user_id, inventory_hash)
);

create table public.local_import_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  collection text not null check (collection in ('user-preferences', 'monthly-goals', 'important-dates', 'tasks', 'daily-checklist', 'focus-sessions')),
  source_record_id text not null,
  source_fingerprint text not null check (source_fingerprint ~ '^[a-f0-9]{64}$'),
  target_id uuid not null,
  created_at timestamptz not null default statement_timestamp(),
  unique (user_id, collection, source_record_id),
  unique (user_id, collection, source_fingerprint)
);

create index local_import_runs_user_updated_idx on public.local_import_runs (user_id, updated_at desc);
create index local_import_records_user_collection_idx on public.local_import_records (user_id, collection);

create trigger local_import_runs_set_updated_at before update on public.local_import_runs for each row execute function public.set_updated_at();
alter table public.local_import_runs enable row level security;
alter table public.local_import_runs force row level security;
alter table public.local_import_records enable row level security;
alter table public.local_import_records force row level security;
create policy local_import_runs_select_own on public.local_import_runs for select to authenticated using ((select auth.uid()) = user_id);
create policy local_import_runs_insert_own on public.local_import_runs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy local_import_runs_update_own on public.local_import_runs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy local_import_records_select_own on public.local_import_records for select to authenticated using ((select auth.uid()) = user_id);
create policy local_import_records_insert_own on public.local_import_records for insert to authenticated with check ((select auth.uid()) = user_id);
revoke all on public.local_import_runs, public.local_import_records from anon;
grant select, insert, update on public.local_import_runs to authenticated;
grant select, insert on public.local_import_records to authenticated;

create or replace function public.import_local_batch(p_inventory_hash text, p_records jsonb)
returns table(source_id text, collection text, status text, message text)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  item jsonb;
  current_user_id uuid := auth.uid();
  item_collection text;
  item_source_id text;
  item_fingerprint text;
  item_target_id uuid;
  item_payload jsonb;
  existing public.local_import_records%rowtype;
  inserted_id uuid;
begin
  if current_user_id is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if p_inventory_hash !~ '^[a-f0-9]{64}$' or jsonb_typeof(p_records) <> 'array' then raise exception 'invalid import request' using errcode = '22023'; end if;
  insert into public.local_import_runs (user_id, inventory_hash, status) values (current_user_id, p_inventory_hash, 'IMPORTING')
    on conflict (user_id, inventory_hash) do update set status = case when public.local_import_runs.status = 'COMPLETED' then 'COMPLETED' else 'IMPORTING' end;
  for item in select value from jsonb_array_elements(p_records)
  loop
    item_collection := item->>'collection'; item_source_id := item->>'source_id'; item_fingerprint := item->>'source_fingerprint'; item_payload := item->'payload';
    begin item_target_id := (item->>'target_id')::uuid; exception when others then source_id := coalesce(item_source_id, ''); collection := coalesce(item_collection, ''); status := 'FAILED'; message := 'ID de destino inválido'; return next; continue; end;
    if item_collection not in ('user-preferences', 'monthly-goals', 'important-dates', 'tasks', 'daily-checklist', 'focus-sessions') or item_source_id is null or item_fingerprint !~ '^[a-f0-9]{64}$' or jsonb_typeof(item_payload) <> 'object' then
      source_id := coalesce(item_source_id, ''); collection := coalesce(item_collection, ''); status := 'FAILED'; message := 'Registro de importação inválido'; return next; continue;
    end if;
    select * into existing from public.local_import_records as record where record.user_id = current_user_id and record.collection = item_collection and record.source_record_id = item_source_id;
    if found then
      source_id := item_source_id; collection := item_collection; status := case when existing.source_fingerprint = item_fingerprint then 'DUPLICATE' else 'FAILED' end; message := case when existing.source_fingerprint = item_fingerprint then null else 'A origem deste registro mudou' end; return next; continue;
    end if;
    begin
      inserted_id := null;
      if item_collection = 'monthly-goals' then insert into public.monthly_goals (id,user_id,month,text,completed) values (item_target_id,current_user_id,(item_payload->>'month' || '-01')::date,item_payload->>'text',(item_payload->>'completed')::boolean) on conflict (id) do nothing returning id into inserted_id;
      elsif item_collection = 'important-dates' then insert into public.important_dates (id,user_id,title,date,priority) values (item_target_id,current_user_id,item_payload->>'title',(item_payload->>'date')::date,(item_payload->>'priority')::public.priority) on conflict (id) do nothing returning id into inserted_id;
      elsif item_collection = 'tasks' then insert into public.tasks (id,user_id,title,description,due_date,status,priority,week_start_date) values (item_target_id,current_user_id,item_payload->>'title',nullif(item_payload->>'description',''),(item_payload->>'dueDate')::date,(item_payload->>'status')::public.task_status,(item_payload->>'priority')::public.priority,(item_payload->>'weekStartDate')::date) on conflict (id) do nothing returning id into inserted_id;
      elsif item_collection = 'daily-checklist' then insert into public.daily_checklist_items (id,user_id,date,text,completed) values (item_target_id,current_user_id,(item_payload->>'date')::date,item_payload->>'text',(item_payload->>'completed')::boolean) on conflict (id) do nothing returning id into inserted_id;
      elsif item_collection = 'focus-sessions' then insert into public.focus_sessions (id,user_id,mode,started_at,ended_at,duration_seconds,time_zone) values (item_target_id,current_user_id,(item_payload->>'mode')::public.focus_mode,(item_payload->>'startedAt')::timestamptz,(item_payload->>'endedAt')::timestamptz,(item_payload->>'durationSeconds')::integer,item_payload->>'timeZone') on conflict (id) do nothing returning id into inserted_id;
      else
        insert into public.user_preferences (user_id,display_name,theme,daily_focus_goal_minutes,pomodoro_work_minutes,pomodoro_short_break_minutes,pomodoro_long_break_minutes,pomodoro_long_break_every,time_zone) values (current_user_id,item_payload->>'displayName',(item_payload->>'theme')::public.theme_preference,(item_payload->>'dailyFocusGoalMinutes')::smallint,(item_payload->>'pomodoroWorkMinutes')::smallint,(item_payload->>'pomodoroShortBreakMinutes')::smallint,(item_payload->>'pomodoroLongBreakMinutes')::smallint,(item_payload->>'pomodoroLongBreakEvery')::smallint,item_payload->>'timeZone') on conflict (user_id) do nothing returning user_id into inserted_id;
      end if;
      if inserted_id is null then source_id := item_source_id; collection := item_collection; status := 'COLLISION'; message := 'Já existe um registro remoto com este ID'; return next; continue; end if;
      insert into public.local_import_records (user_id,collection,source_record_id,source_fingerprint,target_id) values (current_user_id,item_collection,item_source_id,item_fingerprint,item_target_id);
      source_id := item_source_id; collection := item_collection; status := 'IMPORTED'; message := null; return next;
    exception when others then source_id := item_source_id; collection := item_collection; status := 'FAILED'; message := 'O registro não atende às regras remotas'; return next;
    end;
  end loop;
end;
$$;
revoke all on function public.import_local_batch(text, jsonb) from public;
grant execute on function public.import_local_batch(text, jsonb) to authenticated;

create or replace function public.finalize_local_import_run(p_inventory_hash text, p_status public.local_import_run_status)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() is null or p_status not in ('COMPLETED', 'PARTIALLY_FAILED') then raise exception 'invalid import finalization' using errcode = '42501'; end if;
  update public.local_import_runs set status = p_status where user_id = auth.uid() and inventory_hash = p_inventory_hash;
  if not found then raise exception 'import run not found' using errcode = 'P0002'; end if;
end;
$$;
revoke all on function public.finalize_local_import_run(text, public.local_import_run_status) from public;
grant execute on function public.finalize_local_import_run(text, public.local_import_run_status) to authenticated;
