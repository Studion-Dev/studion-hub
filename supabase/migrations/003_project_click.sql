-- 003_project_click.sql
-- Batch 3 revisi: izinkan event project_click untuk klik proyek di portofolio.

alter table public.events drop constraint if exists events_name_check;
alter table public.events
  add constraint events_name_check check (
    name in (
      'page_view',
      'cta_whatsapp_click',
      'package_select',
      'demo_click',
      'project_click'
    )
  );
