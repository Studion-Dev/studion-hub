-- 006_activities.sql
-- Batch 7: timeline aktivitas klien/project.

create table if not exists public.activities (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  project_id bigint references public.projects(id) on delete set null,
  tipe text not null default 'catatan',
  isi text not null,
  waktu timestamptz not null default now(),

  constraint activities_tipe_check check (tipe in ('chat', 'meeting', 'milestone', 'catatan')),
  constraint activities_isi_check check (char_length(isi) between 1 and 4000)
);

comment on table public.activities is 'Timeline komunikasi dan progres klien/project. Hanya admin.';

create index if not exists activities_client_waktu_idx
  on public.activities (client_id, waktu desc);

create index if not exists activities_project_waktu_idx
  on public.activities (project_id, waktu desc)
  where project_id is not null;

-- Hanya admin.
revoke all on table public.activities from anon, authenticated;
grant select, insert, update, delete on table public.activities to authenticated;

alter table public.activities enable row level security;

drop policy if exists "activities_admin_all" on public.activities;
create policy "activities_admin_all"
  on public.activities
  for all
  to authenticated
  using (true)
  with check (true);
