begin;
select plan(12);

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

select * from finish();
rollback;
