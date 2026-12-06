-- 007_invoices.sql
-- Batch 9: invoice per project.

create table if not exists public.invoices (
  id bigint generated always as identity primary key,
  project_id bigint not null unique references public.projects(id) on delete restrict,
  nomor text not null unique,
  tanggal date not null default current_date,
  status text not null default 'unpaid',
  items jsonb not null default '[]'::jsonb,
  catatan text,
  created_at timestamptz not null default now(),

  constraint invoices_nomor_check check (nomor ~ '^INV-[0-9]{6}-[0-9]{3,}$'),
  constraint invoices_status_check check (status in ('unpaid', 'partial', 'paid')),
  constraint invoices_items_array_check check (jsonb_typeof(items) = 'array'),
  constraint invoices_catatan_check check (catatan is null or char_length(catatan) <= 1000)
);

comment on table public.invoices is 'Invoice per project. Satu project satu invoice. Hanya admin.';

create index if not exists invoices_tanggal_idx
  on public.invoices (tanggal desc);

create index if not exists invoices_status_idx
  on public.invoices (status);

-- Hanya admin.
revoke all on table public.invoices from anon, authenticated;
grant select, insert, update, delete on table public.invoices to authenticated;

alter table public.invoices enable row level security;

drop policy if exists "invoices_admin_all" on public.invoices;
create policy "invoices_admin_all"
  on public.invoices
  for all
  to authenticated
  using (true)
  with check (true);
