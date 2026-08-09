create extension if not exists pgcrypto with schema extensions;

create type public.theme_preference as enum ('LIGHT', 'DARK', 'SYSTEM');
create type public.priority as enum ('LOW', 'MEDIUM', 'HIGH');
create type public.task_status as enum ('PENDING', 'DOING', 'DONE');
create type public.focus_mode as enum ('POMODORO', 'STOPWATCH');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = statement_timestamp();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 120),
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp()
);

create table public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 120),
  theme public.theme_preference not null default 'SYSTEM',
  daily_focus_goal_minutes smallint not null default 120 check (daily_focus_goal_minutes between 1 and 1440),
  pomodoro_work_minutes smallint not null default 25 check (pomodoro_work_minutes between 1 and 180),
  pomodoro_short_break_minutes smallint not null default 5 check (pomodoro_short_break_minutes between 1 and 60),
  pomodoro_long_break_minutes smallint not null default 15 check (pomodoro_long_break_minutes between 1 and 60),
  pomodoro_long_break_every smallint not null default 4 check (pomodoro_long_break_every between 1 and 12),
  time_zone text not null default 'UTC' check (time_zone ~ '^[A-Za-z_]+(?:/[A-Za-z0-9_+.-]+)+$' or time_zone = 'UTC'),
  updated_at timestamptz not null default statement_timestamp()
);

create table public.monthly_goals (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null check (month = date_trunc('month', month)::date),
  text text not null check (char_length(btrim(text)) between 1 and 500),
  completed boolean not null default false,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp()
);

create table public.important_dates (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  date date not null,
  priority public.priority not null,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp()
);

create table public.tasks (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text check (description is null or char_length(description) <= 4000),
  due_date date not null,
  status public.task_status not null default 'PENDING',
  priority public.priority not null,
  week_start_date date not null check (extract(dow from week_start_date) = 0),
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp()
);

create table public.daily_checklist_items (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  text text not null check (char_length(btrim(text)) between 1 and 500),
  completed boolean not null default false,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp()
);

create table public.focus_sessions (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  mode public.focus_mode not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_seconds integer not null check (duration_seconds > 0),
  time_zone text not null check (time_zone ~ '^[A-Za-z_]+(?:/[A-Za-z0-9_+.-]+)+$' or time_zone = 'UTC'),
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  constraint focus_sessions_time_order check (ended_at >= started_at)
);

create index monthly_goals_user_month_idx on public.monthly_goals (user_id, month);
create index important_dates_user_date_idx on public.important_dates (user_id, date);
create index tasks_user_week_idx on public.tasks (user_id, week_start_date);
create index tasks_user_due_date_idx on public.tasks (user_id, due_date);
create index checklist_user_date_idx on public.daily_checklist_items (user_id, date);
create index focus_sessions_user_interval_idx on public.focus_sessions (user_id, started_at, ended_at);

do $$
declare table_name text;
begin
  foreach table_name in array array['profiles', 'user_preferences', 'monthly_goals', 'important_dates', 'tasks', 'daily_checklist_items', 'focus_sessions']
  loop
    execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name, table_name);
    execute format('alter table public.%I enable row level security', table_name);
    execute format('alter table public.%I force row level security', table_name);
  end loop;
end $$;

create policy profiles_select_own on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy profiles_insert_own on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy profiles_delete_own on public.profiles for delete to authenticated using ((select auth.uid()) = id);

do $$
declare table_name text;
begin
  foreach table_name in array array['user_preferences', 'monthly_goals', 'important_dates', 'tasks', 'daily_checklist_items', 'focus_sessions']
  loop
    execute format('create policy %I_select_own on public.%I for select to authenticated using ((select auth.uid()) = user_id)', table_name, table_name);
    execute format('create policy %I_insert_own on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', table_name, table_name);
    execute format('create policy %I_update_own on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', table_name, table_name);
    execute format('create policy %I_delete_own on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', table_name, table_name);
  end loop;
end $$;

revoke all on all tables in schema public from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.user_preferences, public.monthly_goals,
  public.important_dates, public.tasks, public.daily_checklist_items, public.focus_sessions to authenticated;
