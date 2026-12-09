create schema if not exists private;

-- Read the caller's current profile role without recursing through Users RLS.
create function private.current_users_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select u.role
  from public."Users" as u
  where u.id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') = 'false';
$$;

revoke all on function private.current_users_role() from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.current_users_role() to authenticated;

alter table public."Users" enable row level security;

-- Keep identity and authorization fields outside client self-updates.
revoke update, truncate, references, trigger on public."Users" from public, anon, authenticated;
grant update (display_name, email, time_slots) on public."Users" to authenticated;

do $$
declare
  existing_policy record;
begin
  for existing_policy in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'Users'
  loop
    execute format('drop policy %I on public."Users"', existing_policy.policyname);
  end loop;
end;
$$;

create policy "Users - staff select self"
on public."Users" for select to authenticated
using (
  id = (select auth.uid())
  and (select auth.jwt() ->> 'is_anonymous') = 'false'
);

create policy "Users - student affairs select all"
on public."Users" for select to authenticated
using ((select private.current_users_role()) = 'student_affairs');

create policy "Users - supervisors select assigned workstudy"
on public."Users" for select to authenticated
using (
  role = 'workstudy'
  and supervisor_id = (select auth.uid())
  and (select private.current_users_role()) = 'admin'
);

create policy "Users - students select workstudy"
on public."Users" for select to authenticated
using (
  role = 'workstudy'
  and (select auth.jwt() ->> 'is_anonymous') = 'true'
);

create policy "Users - student affairs insert staff"
on public."Users" for insert to authenticated
with check (
  role in ('admin', 'workstudy')
  and (select private.current_users_role()) = 'student_affairs'
);

create policy "Users - supervisors insert assigned workstudy"
on public."Users" for insert to authenticated
with check (
  role = 'workstudy'
  and supervisor_id = (select auth.uid())
  and (select private.current_users_role()) = 'admin'
);

create policy "Users - student affairs delete staff"
on public."Users" for delete to authenticated
using (
  role in ('admin', 'workstudy')
  and (select private.current_users_role()) = 'student_affairs'
);

create policy "Users - supervisors delete assigned workstudy"
on public."Users" for delete to authenticated
using (
  role = 'workstudy'
  and supervisor_id = (select auth.uid())
  and (select private.current_users_role()) = 'admin'
);

create policy "Users - staff update self"
on public."Users" for update to authenticated
using (
  id = (select auth.uid())
  and (select auth.jwt() ->> 'is_anonymous') = 'false'
)
with check (
  id = (select auth.uid())
  and (select auth.jwt() ->> 'is_anonymous') = 'false'
);
