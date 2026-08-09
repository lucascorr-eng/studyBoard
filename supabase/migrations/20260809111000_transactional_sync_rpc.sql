drop function if exists public.register_sync_operation(uuid, text, uuid, text, jsonb);

alter table public.sync_operations
  add column if not exists base_updated_at timestamptz,
  add column if not exists base jsonb,
  add column if not exists payload jsonb;

create policy sync_operations_insert_own on public.sync_operations
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
grant insert on public.sync_operations to authenticated;

create or replace function public.apply_sync_operation(
  p_operation_id uuid,
  p_entity_type text,
  p_action text,
  p_entity_id uuid,
  p_base_updated_at timestamptz default null,
  p_base jsonb default null,
  p_payload jsonb default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  previous_result jsonb;
  remote_row jsonb;
  applied_row jsonb;
  outcome jsonb;
  remote_updated_at timestamptz;
begin
  if current_user_id is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  if p_operation_id is null or p_entity_id is null
     or p_entity_type not in ('monthly-goals','important-dates','tasks','daily-checklist','focus-sessions','user-preferences')
     or p_action not in ('create','update','delete') then
    raise exception 'invalid sync operation' using errcode = '22023';
  end if;
  if p_entity_type = 'user-preferences' and p_entity_id <> current_user_id then
    raise exception 'preferences identity mismatch' using errcode = '42501';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(current_user_id::text || ':' || p_operation_id::text, 0));
  select result into previous_result
    from public.sync_operations
   where user_id = current_user_id and operation_id = p_operation_id;
  if found then
    return jsonb_build_object('status','DUPLICATE','operationId',p_operation_id,'original',previous_result);
  end if;

  if p_entity_type = 'monthly-goals' then
    select to_jsonb(t) into remote_row from public.monthly_goals t where t.user_id = current_user_id and t.id = p_entity_id;
  elsif p_entity_type = 'important-dates' then
    select to_jsonb(t) into remote_row from public.important_dates t where t.user_id = current_user_id and t.id = p_entity_id;
  elsif p_entity_type = 'tasks' then
    select to_jsonb(t) into remote_row from public.tasks t where t.user_id = current_user_id and t.id = p_entity_id;
  elsif p_entity_type = 'daily-checklist' then
    select to_jsonb(t) into remote_row from public.daily_checklist_items t where t.user_id = current_user_id and t.id = p_entity_id;
  elsif p_entity_type = 'focus-sessions' then
    select to_jsonb(t) into remote_row from public.focus_sessions t where t.user_id = current_user_id and t.id = p_entity_id;
  else
    select to_jsonb(t) into remote_row from public.user_preferences t where t.user_id = current_user_id;
  end if;

  if p_action = 'create' and remote_row is not null then
    outcome := jsonb_build_object('status','CONFLICT','operationId',p_operation_id,'entityType',p_entity_type,'entityId',p_entity_id,'base',p_base,'local',p_payload,'remote',remote_row);
  elsif p_action in ('update','delete') and remote_row is null then
    outcome := jsonb_build_object('status','REMOTE_DELETED','operationId',p_operation_id,'entityType',p_entity_type,'entityId',p_entity_id,'base',p_base,'local',p_payload,'remote',null);
  else
    remote_updated_at := nullif(remote_row->>'updated_at','')::timestamptz;
    if p_action in ('update','delete') and (p_base_updated_at is null or remote_updated_at is distinct from p_base_updated_at) then
      outcome := jsonb_build_object('status','CONFLICT','operationId',p_operation_id,'entityType',p_entity_type,'entityId',p_entity_id,'base',p_base,'local',p_payload,'remote',remote_row);
    else
      if p_action = 'delete' then
        if p_entity_type = 'monthly-goals' then delete from public.monthly_goals where user_id = current_user_id and id = p_entity_id returning to_jsonb(monthly_goals.*) into applied_row;
        elsif p_entity_type = 'important-dates' then delete from public.important_dates where user_id = current_user_id and id = p_entity_id returning to_jsonb(important_dates.*) into applied_row;
        elsif p_entity_type = 'tasks' then delete from public.tasks where user_id = current_user_id and id = p_entity_id returning to_jsonb(tasks.*) into applied_row;
        elsif p_entity_type = 'daily-checklist' then delete from public.daily_checklist_items where user_id = current_user_id and id = p_entity_id returning to_jsonb(daily_checklist_items.*) into applied_row;
        elsif p_entity_type = 'focus-sessions' then delete from public.focus_sessions where user_id = current_user_id and id = p_entity_id returning to_jsonb(focus_sessions.*) into applied_row;
        else delete from public.user_preferences where user_id = current_user_id returning to_jsonb(user_preferences.*) into applied_row;
        end if;
      elsif p_entity_type = 'monthly-goals' then
        if p_action = 'create' then insert into public.monthly_goals (id,user_id,month,text,completed) values (p_entity_id,current_user_id,((p_payload->>'month') || '-01')::date,p_payload->>'text',(p_payload->>'completed')::boolean) returning to_jsonb(monthly_goals.*) into applied_row;
        else update public.monthly_goals set month=((p_payload->>'month') || '-01')::date,text=p_payload->>'text',completed=(p_payload->>'completed')::boolean where user_id=current_user_id and id=p_entity_id returning to_jsonb(monthly_goals.*) into applied_row; end if;
      elsif p_entity_type = 'important-dates' then
        if p_action = 'create' then insert into public.important_dates (id,user_id,title,date,priority) values (p_entity_id,current_user_id,p_payload->>'title',(p_payload->>'date')::date,(p_payload->>'priority')::public.priority) returning to_jsonb(important_dates.*) into applied_row;
        else update public.important_dates set title=p_payload->>'title',date=(p_payload->>'date')::date,priority=(p_payload->>'priority')::public.priority where user_id=current_user_id and id=p_entity_id returning to_jsonb(important_dates.*) into applied_row; end if;
      elsif p_entity_type = 'tasks' then
        if p_action = 'create' then insert into public.tasks (id,user_id,title,description,due_date,status,priority,week_start_date) values (p_entity_id,current_user_id,p_payload->>'title',nullif(p_payload->>'description',''),(p_payload->>'dueDate')::date,(p_payload->>'status')::public.task_status,(p_payload->>'priority')::public.priority,(p_payload->>'weekStartDate')::date) returning to_jsonb(tasks.*) into applied_row;
        else update public.tasks set title=p_payload->>'title',description=nullif(p_payload->>'description',''),due_date=(p_payload->>'dueDate')::date,status=(p_payload->>'status')::public.task_status,priority=(p_payload->>'priority')::public.priority,week_start_date=(p_payload->>'weekStartDate')::date where user_id=current_user_id and id=p_entity_id returning to_jsonb(tasks.*) into applied_row; end if;
      elsif p_entity_type = 'daily-checklist' then
        if p_action = 'create' then insert into public.daily_checklist_items (id,user_id,date,text,completed) values (p_entity_id,current_user_id,(p_payload->>'date')::date,p_payload->>'text',(p_payload->>'completed')::boolean) returning to_jsonb(daily_checklist_items.*) into applied_row;
        else update public.daily_checklist_items set date=(p_payload->>'date')::date,text=p_payload->>'text',completed=(p_payload->>'completed')::boolean where user_id=current_user_id and id=p_entity_id returning to_jsonb(daily_checklist_items.*) into applied_row; end if;
      elsif p_entity_type = 'focus-sessions' then
        if p_action = 'create' then insert into public.focus_sessions (id,user_id,mode,started_at,ended_at,duration_seconds,time_zone) values (p_entity_id,current_user_id,(p_payload->>'mode')::public.focus_mode,(p_payload->>'startedAt')::timestamptz,(p_payload->>'endedAt')::timestamptz,(p_payload->>'durationSeconds')::integer,p_payload->>'timeZone') returning to_jsonb(focus_sessions.*) into applied_row;
        else update public.focus_sessions set mode=(p_payload->>'mode')::public.focus_mode,started_at=(p_payload->>'startedAt')::timestamptz,ended_at=(p_payload->>'endedAt')::timestamptz,duration_seconds=(p_payload->>'durationSeconds')::integer,time_zone=p_payload->>'timeZone' where user_id=current_user_id and id=p_entity_id returning to_jsonb(focus_sessions.*) into applied_row; end if;
      else
        if p_action = 'create' then insert into public.user_preferences (user_id,display_name,theme,daily_focus_goal_minutes,pomodoro_work_minutes,pomodoro_short_break_minutes,pomodoro_long_break_minutes,pomodoro_long_break_every,time_zone) values (current_user_id,p_payload->>'displayName',(p_payload->>'theme')::public.theme_preference,(p_payload->>'dailyFocusGoalMinutes')::smallint,(p_payload->>'pomodoroWorkMinutes')::smallint,(p_payload->>'pomodoroShortBreakMinutes')::smallint,(p_payload->>'pomodoroLongBreakMinutes')::smallint,(p_payload->>'pomodoroLongBreakEvery')::smallint,p_payload->>'timeZone') returning to_jsonb(user_preferences.*) into applied_row;
        else update public.user_preferences set display_name=p_payload->>'displayName',theme=(p_payload->>'theme')::public.theme_preference,daily_focus_goal_minutes=(p_payload->>'dailyFocusGoalMinutes')::smallint,pomodoro_work_minutes=(p_payload->>'pomodoroWorkMinutes')::smallint,pomodoro_short_break_minutes=(p_payload->>'pomodoroShortBreakMinutes')::smallint,pomodoro_long_break_minutes=(p_payload->>'pomodoroLongBreakMinutes')::smallint,pomodoro_long_break_every=(p_payload->>'pomodoroLongBreakEvery')::smallint,time_zone=p_payload->>'timeZone' where user_id=current_user_id returning to_jsonb(user_preferences.*) into applied_row; end if;
      end if;
      outcome := jsonb_build_object('status','APPLIED','operationId',p_operation_id,'entityType',p_entity_type,'entityId',p_entity_id,'record',applied_row);
    end if;
  end if;

  insert into public.sync_operations (user_id,operation_id,entity_type,entity_id,action,result,base_updated_at,base,payload)
  values (current_user_id,p_operation_id,p_entity_type,p_entity_id,p_action,outcome,p_base_updated_at,p_base,p_payload);
  return outcome;
end;
$$;

revoke all on function public.apply_sync_operation(uuid,text,text,uuid,timestamptz,jsonb,jsonb) from public;
grant execute on function public.apply_sync_operation(uuid,text,text,uuid,timestamptz,jsonb,jsonb) to authenticated;
