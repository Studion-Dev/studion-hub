-- 002_events_admin_read.sql
-- Batch 2: admin (authenticated) boleh membaca events untuk dashboard tracking.

grant select on table public.events to authenticated;

drop policy if exists "events_select_admin" on public.events;
create policy "events_select_admin"
  on public.events
  for select
  to authenticated
  using (true);
