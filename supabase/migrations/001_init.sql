-- 001_init.sql
-- Batch 1: tabel events dan site_content beserta RLS.
-- Jalankan di Supabase SQL Editor oleh pemilik project.

-- ---------------------------------------------------------------------------
-- events: event tracking dari landing page (ditulis lewat endpoint server).
-- ---------------------------------------------------------------------------
create table if not exists public.events (
  id bigint generated always as identity primary key,
  name text not null,
  path text not null,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),

  constraint events_name_check check (
    name in ('page_view', 'cta_whatsapp_click', 'package_select', 'demo_click')
  ),
  constraint events_path_check check (char_length(path) between 1 and 512),
  constraint events_referrer_check check (
    referrer is null or char_length(referrer) <= 2048
  ),
  constraint events_utm_source_check check (
    utm_source is null or char_length(utm_source) <= 200
  ),
  constraint events_utm_medium_check check (
    utm_medium is null or char_length(utm_medium) <= 200
  ),
  constraint events_utm_campaign_check check (
    utm_campaign is null or char_length(utm_campaign) <= 200
  ),
  constraint events_meta_object_check check (jsonb_typeof(meta) = 'object')
);

comment on table public.events is 'Event tracking landing page. Hanya insert dari publik, tanpa akses baca publik.';

create index if not exists events_created_at_idx
  on public.events (created_at desc);

create index if not exists events_name_created_at_idx
  on public.events (name, created_at desc);

create index if not exists events_utm_source_idx
  on public.events (utm_source)
  where utm_source is not null;

create index if not exists events_referrer_idx
  on public.events (referrer)
  where referrer is not null;

-- ---------------------------------------------------------------------------
-- site_content: konten landing page yang bisa diubah dari admin.
-- ---------------------------------------------------------------------------
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),

  constraint site_content_key_check check (char_length(key) between 1 and 100),
  constraint site_content_value_object_check check (jsonb_typeof(value) = 'object')
);

comment on table public.site_content is 'Konten landing page per key. Publik hanya boleh baca, admin boleh ubah.';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
  before update on public.site_content
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Hak akses tabel (least privilege; RLS tetap jadi lapisan utama).
-- ---------------------------------------------------------------------------
revoke all on table public.events from anon, authenticated;
grant insert on table public.events to anon, authenticated;

revoke all on table public.site_content from anon, authenticated;
grant select on table public.site_content to anon, authenticated;
grant insert, update on table public.site_content to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.events enable row level security;
alter table public.site_content enable row level security;

drop policy if exists "events_insert_public" on public.events;
create policy "events_insert_public"
  on public.events
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "site_content_select_public" on public.site_content;
create policy "site_content_select_public"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "site_content_insert_admin" on public.site_content;
create policy "site_content_insert_admin"
  on public.site_content
  for insert
  to authenticated
  with check (true);

drop policy if exists "site_content_update_admin" on public.site_content;
create policy "site_content_update_admin"
  on public.site_content
  for update
  to authenticated
  using (true)
  with check (true);
