-- 004_clients.sql
-- Batch 5: tabel clients untuk data klien admin.

create table if not exists public.clients (
  id bigint generated always as identity primary key,
  nama text not null,
  kontak text,
  sumber text,
  status text not null default 'prospek',
  catatan text,
  created_at timestamptz not null default now(),

  constraint clients_nama_check check (char_length(nama) between 1 and 120),
  constraint clients_kontak_check check (kontak is null or char_length(kontak) <= 200),
  constraint clients_sumber_check check (sumber is null or char_length(sumber) <= 100),
  constraint clients_status_check check (status in ('prospek', 'aktif', 'selesai', 'nonaktif')),
  constraint clients_catatan_check check (catatan is null or char_length(catatan) <= 4000)
);

comment on table public.clients is 'Data klien admin. Hanya user login yang boleh mengakses.';

create index if not exists clients_created_at_idx
  on public.clients (created_at desc);

create index if not exists clients_status_created_at_idx
  on public.clients (status, created_at desc);

-- Hanya admin.
revoke all on table public.clients from anon, authenticated;
grant select, insert, update, delete on table public.clients to authenticated;

alter table public.clients enable row level security;

drop policy if exists "clients_admin_all" on public.clients;
create policy "clients_admin_all"
  on public.clients
  for all
  to authenticated
  using (true)
  with check (true);
