-- Lets everyone read show_reviews, and only one signed-in account change it.
-- Follow docs/cloud-setup.md first: the account must already exist.
--
-- Replace OWNER_EMAIL below with that account's email, then run everything in
-- the Supabase SQL Editor. Don't commit your email to this repository.
--
-- It touches only show_reviews and a private backup copy of it. If any step
-- fails, nothing changes. It is safe to run again.

begin;

-- Private copy of the ratings from before the first run. The app can't read it.
create table if not exists public.show_reviews_backup as
  table public.show_reviews;
alter table public.show_reviews_backup enable row level security;
revoke all on public.show_reviews_backup from anon, authenticated;

do $$
declare
  owner_email constant text := 'OWNER_EMAIL';
  owner_id uuid;
  old_policy record;
begin
  select id into owner_id
  from auth.users
  where lower(email) = lower(trim(owner_email))
    and email_confirmed_at is not null;

  if owner_id is null then
    raise exception 'No confirmed account has the email "%". Nothing was changed.',
      owner_email;
  end if;

  -- Remove every existing rule on this table, whatever it is called, because
  -- one leftover open rule would keep the table open.
  for old_policy in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'show_reviews'
  loop
    execute format('drop policy %I on public.show_reviews', old_policy.policyname);
  end loop;

  create policy "anyone reads show_reviews"
  on public.show_reviews for select to anon, authenticated using (true);

  -- Tied to one account, not to "any signed-in user", because other apps
  -- share this Supabase project and may have accounts of their own.
  execute format(
    'create policy "owner changes show_reviews" on public.show_reviews
     for all to authenticated
     using ((select auth.uid()) = %L::uuid)
     with check ((select auth.uid()) = %L::uuid)',
    owner_id, owner_id
  );
end
$$;

alter table public.show_reviews enable row level security;

revoke all on public.show_reviews from public, anon, authenticated;
grant select on public.show_reviews to anon, authenticated;
grant insert, update, delete on public.show_reviews to authenticated;

commit;

-- Should list exactly two rules: "anyone reads" and "owner changes".
select policyname, cmd, roles from pg_policies
where schemaname = 'public' and tablename = 'show_reviews';
