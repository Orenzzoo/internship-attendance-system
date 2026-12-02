-- Only the signed-in station account can read or change attendance.
-- Before this, anyone with the site link (or the public key) could.
--
-- Run this AFTER the login version of the app is live and the station account works,
-- or the site will show "Can't reach the database" until someone signs in.

drop policy if exists "Anyone can read students" on public.students;
drop policy if exists "Anyone can read entries" on public.entries;
drop policy if exists "Anyone can add entries" on public.entries;
drop policy if exists "Anyone can edit entries" on public.entries;
drop policy if exists "Anyone can delete entries" on public.entries;

drop policy if exists "Signed in can read students" on public.students;
create policy "Signed in can read students" on public.students
  for select to authenticated using (true);

drop policy if exists "Signed in can read entries" on public.entries;
create policy "Signed in can read entries" on public.entries
  for select to authenticated using (true);

drop policy if exists "Signed in can add entries" on public.entries;
create policy "Signed in can add entries" on public.entries
  for insert to authenticated with check (true);

drop policy if exists "Signed in can edit entries" on public.entries;
create policy "Signed in can edit entries" on public.entries
  for update to authenticated using (true) with check (true);

drop policy if exists "Signed in can delete entries" on public.entries;
create policy "Signed in can delete entries" on public.entries
  for delete to authenticated using (true);

revoke all on public.students, public.entries from anon;
grant select on public.students to authenticated;
grant select, insert, update, delete on public.entries to authenticated;
