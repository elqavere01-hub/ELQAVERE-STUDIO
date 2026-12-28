-- ELQAVERE DIGITAL STUDIO — Database Schema (PostgreSQL / Supabase)
-- Run this script FIRST in Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- Helper to keep updated_at current
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. PROFILES (Linked to auth.users for RBAC)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'developer' check (role in ('super_admin', 'admin', 'marketing', 'developer')),
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 2. LEADS (Incoming project briefs from Start Your Project)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  request_code text not null unique,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  business_name text not null check (char_length(trim(business_name)) >= 1),
  whatsapp_number text not null check (char_length(trim(whatsapp_number)) >= 8),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  location text not null,
  instagram_url text,
  website_type text not null,
  objectives text[] not null default '{}',
  budget_range text not null,
  target_completion text,
  required_features text[] not null default '{}',
  reference_url text,
  description text not null check (char_length(trim(description)) >= 10),
  attachment_url text,
  attachment_name text,
  status text not null default 'New Lead' check (
    status in (
      'New Lead',
      'Contacted',
      'Consultation',
      'Proposal Sent',
      'Negotiation',
      'Approved',
      'In Progress',
      'Completed',
      'Rejected'
    )
  ),
  assigned_pic text,
  internal_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_leads_status on public.leads (status);
create index if not exists idx_leads_created_at on public.leads (created_at desc);

-- 3. CLIENTS
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  business_name text not null,
  email text not null,
  whatsapp_number text not null,
  location text,
  instagram_url text,
  consultation_history text,
  internal_notes text,
  source_lead_id uuid references public.leads (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4. PROJECTS
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  project_code text not null unique,
  title text not null,
  client_id uuid references public.clients (id) on delete set null,
  client_name text,
  service_type text not null,
  status text not null default 'Discovery' check (
    status in ('Discovery', 'Design', 'Development', 'Review', 'Launch', 'Completed', 'On Hold')
  ),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  deadline date,
  assigned_developer text,
  assigned_marketing text,
  notes text,
  live_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_projects_status on public.projects (status);

-- 5. PROJECT UPDATES
create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  author_name text not null,
  summary text not null,
  progress_snapshot integer not null default 0 check (progress_snapshot >= 0 and progress_snapshot <= 100),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_project_updates_project_id on public.project_updates (project_id);

-- 6. SERVICES
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text not null,
  description text not null,
  benefits text[] not null default '{}',
  features text[] not null default '{}',
  complexity text not null default 'Standard' check (complexity in ('Essential', 'Standard', 'Advanced', 'Enterprise')),
  starting_price_note text not null default 'Scope-based estimate',
  image_key text,
  image_url text,
  is_active boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 7. PRICING PACKAGES
create table if not exists public.pricing_packages (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  audience text not null,
  description text not null,
  price_label text not null default 'Custom Quote',
  price_note text not null default '',
  pages_included text not null default '',
  admin_dashboard text not null default '',
  revisions text not null default '',
  timeline text not null default '',
  domain_info text not null default '',
  hosting_info text not null default '',
  maintenance_info text not null default '',
  additional_costs text not null default '',
  features text[] not null default '{}',
  is_popular boolean not null default false,
  is_active boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 8. PORTFOLIO PROJECTS
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (
    category in ('Restaurant', 'Coffee Shop', 'Beauty & Treatment', 'Company Profile', 'E-Commerce', 'Custom Application')
  ),
  project_label text not null default 'Concept Project' check (
    project_label in ('Concept Project', 'Demo Project', 'Client Project')
  ),
  summary text not null,
  description text not null,
  challenge text,
  solution text,
  features text[] not null default '{}',
  tech_notes text[] not null default '{}',
  cover_image_key text,
  cover_image_url text,
  gallery_urls text[] not null default '{}',
  live_demo_url text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_portfolio_category on public.portfolio_projects (category);

-- 9. TESTIMONIALS
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  client_role text not null,
  company_name text not null,
  quote text not null,
  outcome text,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 10. FAQS
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'General',
  display_order integer not null default 1,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 11. SITE SETTINGS
create table if not exists public.site_settings (
  id text primary key default 'default',
  brand_name text not null default 'ELQAVERE',
  brand_descriptor text not null default 'DIGITAL STUDIO',
  tagline text not null default 'Crafting Thoughtful Digital Experiences.',
  brand_description text not null,
  whatsapp_display text not null default '082133921190',
  whatsapp_number text not null default '6282133921190',
  instagram_handle text not null default '@elqavere.studio',
  instagram_url text not null default 'https://instagram.com/elqavere.studio',
  email text not null default 'hello@elqavere.studio',
  location text not null default 'Indonesia · Working Remotely Worldwide',
  footer_note text not null default '',
  seo_title text not null default 'ELQAVERE Digital Studio',
  seo_description text not null default '',
  logo_url text,
  updated_at timestamptz not null default timezone('utc', now())
);

-- 12. ACTIVITY LOGS
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  actor_email text not null,
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  details text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_activity_created_at on public.activity_logs (created_at desc);

-- Triggers for updated_at
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'leads', 'clients', 'projects', 'services',
    'pricing_packages', 'portfolio_projects', 'testimonials',
    'faqs', 'site_settings'
  ] loop
    execute format(
      'drop trigger if exists trg_%I_updated_at on public.%I;
       create trigger trg_%I_updated_at before update on public.%I
       for each row execute function public.set_updated_at();',
      tbl, tbl, tbl, tbl
    );
  end loop;
end $$;
