-- ELQAVERE DIGITAL STUDIO — Row-Level Security Policies
-- Run this script SECOND in Supabase SQL Editor (after schema.sql).

-- Security helper function returning current active user's role
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles
  where id = auth.uid() and is_active = true
  limit 1;
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.project_updates enable row level security;
alter table public.services enable row level security;
alter table public.pricing_packages enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.site_settings enable row level security;
alter table public.activity_logs enable row level security;

-- 1. PROFILES: Users can read own profile; only super_admin can list/modify roles
create policy "profiles_read_own_or_super"
  on public.profiles for select
  using (auth.uid() = id or public.current_user_role() = 'super_admin');

create policy "profiles_update_super_only"
  on public.profiles for update
  using (public.current_user_role() = 'super_admin')
  with check (public.current_user_role() = 'super_admin');

create policy "profiles_insert_super_only"
  on public.profiles for insert
  with check (public.current_user_role() = 'super_admin');

-- 2. LEADS: Public can INSERT a valid new lead; NEVER read others' leads
create policy "leads_public_insert"
  on public.leads for insert
  with check (status = 'New Lead');

create policy "leads_staff_read"
  on public.leads for select
  using (public.current_user_role() in ('super_admin', 'admin', 'marketing'));

create policy "leads_staff_update"
  on public.leads for update
  using (public.current_user_role() in ('super_admin', 'admin', 'marketing'))
  with check (public.current_user_role() in ('super_admin', 'admin', 'marketing'));

create policy "leads_admin_delete"
  on public.leads for delete
  using (public.current_user_role() in ('super_admin', 'admin'));

-- 3. CLIENTS: Super Admin, Admin, Marketing
create policy "clients_staff_all"
  on public.clients for all
  using (public.current_user_role() in ('super_admin', 'admin', 'marketing'))
  with check (public.current_user_role() in ('super_admin', 'admin', 'marketing'));

-- 4. PROJECTS & UPDATES: Super Admin, Admin, Developer, Marketing (read); Dev/Admin/Super (write)
create policy "projects_staff_read"
  on public.projects for select
  using (public.current_user_role() in ('super_admin', 'admin', 'developer', 'marketing'));

create policy "projects_dev_admin_write"
  on public.projects for insert
  with check (public.current_user_role() in ('super_admin', 'admin', 'developer'));

create policy "projects_dev_admin_update"
  on public.projects for update
  using (public.current_user_role() in ('super_admin', 'admin', 'developer'))
  with check (public.current_user_role() in ('super_admin', 'admin', 'developer'));

create policy "projects_admin_delete"
  on public.projects for delete
  using (public.current_user_role() in ('super_admin', 'admin'));

create policy "project_updates_read"
  on public.project_updates for select
  using (public.current_user_role() in ('super_admin', 'admin', 'developer', 'marketing'));

create policy "project_updates_write"
  on public.project_updates for insert
  with check (public.current_user_role() in ('super_admin', 'admin', 'developer'));

-- 5. PUBLIC CATALOG TABLES: Public read published/active; Admin/Super manage
create policy "services_public_read"
  on public.services for select
  using (is_active = true or public.current_user_role() in ('super_admin', 'admin'));

create policy "services_admin_write"
  on public.services for all
  using (public.current_user_role() in ('super_admin', 'admin'))
  with check (public.current_user_role() in ('super_admin', 'admin'));

create policy "pricing_public_read"
  on public.pricing_packages for select
  using (is_active = true or public.current_user_role() in ('super_admin', 'admin'));

create policy "pricing_admin_write"
  on public.pricing_packages for all
  using (public.current_user_role() in ('super_admin', 'admin'))
  with check (public.current_user_role() in ('super_admin', 'admin'));

create policy "portfolio_public_read"
  on public.portfolio_projects for select
  using (is_published = true or public.current_user_role() in ('super_admin', 'admin', 'developer', 'marketing'));

create policy "portfolio_staff_write"
  on public.portfolio_projects for all
  using (public.current_user_role() in ('super_admin', 'admin', 'developer', 'marketing'))
  with check (public.current_user_role() in ('super_admin', 'admin', 'developer', 'marketing'));

create policy "testimonials_public_read"
  on public.testimonials for select
  using (is_published = true or public.current_user_role() in ('super_admin', 'admin', 'marketing'));

create policy "testimonials_staff_write"
  on public.testimonials for all
  using (public.current_user_role() in ('super_admin', 'admin', 'marketing'))
  with check (public.current_user_role() in ('super_admin', 'admin', 'marketing'));

create policy "faqs_public_read"
  on public.faqs for select
  using (is_published = true or public.current_user_role() in ('super_admin', 'admin', 'marketing'));

create policy "faqs_staff_write"
  on public.faqs for all
  using (public.current_user_role() in ('super_admin', 'admin', 'marketing'))
  with check (public.current_user_role() in ('super_admin', 'admin', 'marketing'));

create policy "site_settings_public_read"
  on public.site_settings for select
  using (true);

create policy "site_settings_admin_write"
  on public.site_settings for all
  using (public.current_user_role() in ('super_admin', 'admin'))
  with check (public.current_user_role() in ('super_admin', 'admin'));

-- 6. ACTIVITY LOGS: Authenticated staff can insert own log; Admin/Super can read
create policy "activity_staff_insert"
  on public.activity_logs for insert
  with check (public.current_user_role() in ('super_admin', 'admin', 'marketing', 'developer'));

create policy "activity_admin_read"
  on public.activity_logs for select
  using (public.current_user_role() in ('super_admin', 'admin'));

-- Storage Buckets (create via Supabase Dashboard or SQL)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('project-files', 'project-files', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create policy "public_media_read"
  on storage.objects for select
  using (bucket_id = 'public-media');

create policy "public_media_staff_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'public-media'
    and public.current_user_role() in ('super_admin', 'admin', 'developer', 'marketing')
  );

create policy "project_files_public_upload"
  on storage.objects for insert
  with check (bucket_id = 'project-files');

create policy "project_files_staff_read"
  on storage.objects for select
  using (
    bucket_id = 'project-files'
    and public.current_user_role() in ('super_admin', 'admin', 'marketing')
  );
