-- Apply this AFTER deploying the matching app version: that version creates
-- businesses through the server, older versions write them directly.

-- 1. Businesses are opened only through the server. Until now a signed-in account
--    could insert one directly with the public key and so skip the invitation phase.
revoke insert on public.businesses from authenticated;
do $$ declare c record; begin
  for c in select column_name from information_schema.column_privileges
            where table_schema='public' and table_name='businesses' and grantee='authenticated' and privilege_type='INSERT' loop
    execute format('revoke insert(%I) on public.businesses from authenticated', c.column_name);
  end loop;
end $$;
drop policy if exists business_create on public.businesses;

-- 2. Counting an attempt locks one row only and stays cheap under attack.
create index if not exists rate_limits_window_idx on private.rate_limits(window_start);

-- 3. New start of the free phase. A date that was already changed by hand is kept.
update public.platform_settings
   set value = jsonb_set(value, '{free_from}', '"2027-01-14"')
 where key = 'release' and value->>'free_from' = '2027-01-01';
