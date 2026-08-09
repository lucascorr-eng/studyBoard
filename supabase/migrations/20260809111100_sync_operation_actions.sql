alter table public.sync_operations drop constraint sync_operations_action_check;
alter table public.sync_operations add constraint sync_operations_action_check check (action in ('create','update','delete'));
