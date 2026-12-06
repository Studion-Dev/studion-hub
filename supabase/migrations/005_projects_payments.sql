-- 005_projects_payments.sql
-- Batch 6: tabel projects dan payments.

create table if not exists public.projects (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete restrict,
  nama text not null,
  total_harga integer not null default 0,
  status text not null default 'berjalan',
  deadline date,
  created_at timestamptz not null default now(),

  constraint projects_nama_check check (char_length(nama) between 1 and 150),
  constraint projects_total_harga_check check (total_harga >= 0),
  constraint projects_status_check check (status in ('berjalan', 'selesai', 'batal'))
);

comment on table public.projects is 'Project milik klien. Hanya admin yang boleh mengakses.';

create index if not exists projects_client_id_idx
  on public.projects (client_id);

create index if not exists projects_status_idx
  on public.projects (status);

create index if not exists projects_deadline_idx
  on public.projects (deadline);

create table if not exists public.payments (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects(id) on delete restrict,
  jenis text not null default 'dp',
  jumlah integer not null,
  tanggal date not null default current_date,
  catatan text,
  created_at timestamptz not null default now(),

  constraint payments_jenis_check check (jenis in ('dp', 'pelunasan', 'lainnya')),
  constraint payments_jumlah_check check (jumlah > 0),
  constraint payments_catatan_check check (catatan is null or char_length(catatan) <= 1000)
);

comment on table public.payments is 'Pembayaran project (DP, pelunasan, lainnya). Hanya admin.';

create index if not exists payments_project_id_idx
  on public.payments (project_id);

create index if not exists payments_tanggal_idx
  on public.payments (tanggal desc);

-- Hanya admin.
revoke all on table public.projects from anon, authenticated;
grant select, insert, update, delete on table public.projects to authenticated;

revoke all on table public.payments from anon, authenticated;
grant select, insert, update, delete on table public.payments to authenticated;

alter table public.projects enable row level security;
alter table public.payments enable row level security;

drop policy if exists "projects_admin_all" on public.projects;
create policy "projects_admin_all"
  on public.projects
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "payments_admin_all" on public.payments;
create policy "payments_admin_all"
  on public.payments
  for all
  to authenticated
  using (true)
  with check (true);
