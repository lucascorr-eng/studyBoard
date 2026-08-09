create extension if not exists pgtap with schema extensions;

-- Supabase creates this administrative event-trigger function in public.
-- It does not need to be callable through PostgREST by application roles.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end
$$;
