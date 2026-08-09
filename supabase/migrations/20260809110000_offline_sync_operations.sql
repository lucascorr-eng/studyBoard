create table public.sync_operations (
  user_id uuid not null references auth.users(id) on delete cascade,
  operation_id uuid not null,
  entity_type text not null check (entity_type in ('monthly-goals','important-dates','tasks','daily-checklist','focus-sessions','user-preferences')),
  entity_id uuid not null,
  action text not null check (action in ('save','delete')),
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default statement_timestamp(),
  primary key (user_id, operation_id)
);
create index sync_operations_user_created_idx on public.sync_operations (user_id, created_at desc);
alter table public.sync_operations enable row level security;
alter table public.sync_operations force row level security;
create policy sync_operations_select_own on public.sync_operations for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.sync_operations from anon;
grant select on public.sync_operations to authenticated;

create or replace function public.register_sync_operation(p_operation_id uuid, p_entity_type text, p_entity_id uuid, p_action text, p_result jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare current_user_id uuid := auth.uid(); existing jsonb;
begin
  if current_user_id is null then raise exception 'authentication required' using errcode = '42501'; end if;
  select result into existing from public.sync_operations where user_id = current_user_id and operation_id = p_operation_id;
  if found then return existing; end if;
  insert into public.sync_operations (user_id,operation_id,entity_type,entity_id,action,result) values (current_user_id,p_operation_id,p_entity_type,p_entity_id,p_action,coalesce(p_result,'{}'::jsonb));
  return coalesce(p_result,'{}'::jsonb);
end;
$$;
revoke all on function public.register_sync_operation(uuid,text,uuid,text,jsonb) from public;
grant execute on function public.register_sync_operation(uuid,text,uuid,text,jsonb) to authenticated;
