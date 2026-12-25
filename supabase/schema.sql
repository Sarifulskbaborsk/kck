-- =============================================================================
-- KCK GROUP - Supabase PostgreSQL Schema, Row Level Security (RLS) & Storage
-- Run this entire script inside your Supabase Dashboard -> SQL Editor.
-- =============================================================================

-- 1. Helper extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Admin Users Table (Locked strictly to authorized KCK GROUP admin emails)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT admin_users_email_check
    CHECK (lower(email) IN ('sksariful35724@gmail.com', 'sksariful357@gmail.com'))
);

-- Ensure existing databases upgrade the email constraint safely when re-running this script
ALTER TABLE public.admin_users
  DROP CONSTRAINT IF EXISTS admin_users_email_check;
ALTER TABLE public.admin_users
  ADD CONSTRAINT admin_users_email_check
  CHECK (lower(email) IN ('sksariful35724@gmail.com', 'sksariful357@gmail.com'));

-- Security-definer helper so RLS policies enforce admin_users membership, authorized email, AND verified email
CREATE OR REPLACE FUNCTION public.is_kck_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, auth
AS $$
  SELECT
    lower(coalesce(auth.jwt() ->> 'email', '')) IN ('sksariful35724@gmail.com', 'sksariful357@gmail.com')
    AND EXISTS (
      SELECT 1
      FROM public.admin_users au
      JOIN auth.users u ON u.id = au.user_id
      WHERE au.user_id = auth.uid()
        AND lower(au.email) IN ('sksariful35724@gmail.com', 'sksariful357@gmail.com')
        AND lower(u.email) IN ('sksariful35724@gmail.com', 'sksariful357@gmail.com')
        AND u.email_confirmed_at IS NOT NULL
    );
$$;

-- 3. Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  short_description TEXT NOT NULL CHECK (char_length(short_description) BETWEEN 5 AND 300),
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'Android Applications',
      'Websites',
      'Mobile Games',
      'AI Projects',
      'Business Software',
      'Upcoming Projects'
    )
  ),
  status TEXT NOT NULL DEFAULT 'Planning' CHECK (
    status IN (
      'Planning',
      'In Development',
      'Testing',
      'Ready for Release',
      'Released'
    )
  ),
  version TEXT NOT NULL DEFAULT '1.0.0',
  release_date DATE,
  logo_url TEXT,
  poster_url TEXT,
  screenshots TEXT[] NOT NULL DEFAULT '{}',
  website_url TEXT,
  apk_url TEXT,
  github_url TEXT,
  highlights TEXT[] NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_published ON public.projects(is_published);

-- 4. Project Releases & Announcements Table
CREATE TABLE IF NOT EXISTS public.project_releases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  project_name TEXT NOT NULL,
  version TEXT NOT NULL,
  title TEXT NOT NULL,
  announcement TEXT NOT NULL,
  whats_new TEXT[] NOT NULL DEFAULT '{}',
  poster_url TEXT,
  release_date DATE NOT NULL DEFAULT CURRENT_DATE,
  release_type TEXT NOT NULL DEFAULT 'released' CHECK (release_type IN ('released', 'upcoming')),
  apk_url TEXT,
  website_url TEXT,
  github_url TEXT,
  is_announcement_banner BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_releases_date ON public.project_releases(release_date DESC);

-- 5. Site Settings (Singleton row id = 1 for First Project Launch Poster & Company Info)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  company_name TEXT NOT NULL DEFAULT 'KCK GROUP',
  tagline TEXT NOT NULL DEFAULT 'Innovating Technology, Building Tomorrow.',
  hero_headline TEXT NOT NULL DEFAULT 'Building Digital Solutions for Tomorrow.',
  hero_intro TEXT NOT NULL DEFAULT 'KCK GROUP engineers Android applications, modern web platforms, mobile games, AI tools, and reliable business software designed for everyday performance.',
  contact_email TEXT NOT NULL DEFAULT 'contact@kckgroup.dev',
  contact_phone TEXT NOT NULL DEFAULT '+1 (555) 204-8890',
  location TEXT NOT NULL DEFAULT 'Global Remote Engineering Studio',
  first_launch_project_slug TEXT,
  first_launch_title TEXT NOT NULL DEFAULT 'KCK Pulse Mobile',
  first_launch_subtitle TEXT NOT NULL DEFAULT 'OUR FIRST PROJECT RELEASE',
  first_launch_description TEXT NOT NULL DEFAULT 'A fast, offline-ready Android workspace built by KCK GROUP to simplify project tracking, daily schedules, and field team operations.',
  first_launch_version TEXT NOT NULL DEFAULT 'v1.0.0',
  first_launch_date DATE NOT NULL DEFAULT '2026-12-20',
  first_launch_poster_url TEXT,
  first_launch_download_url TEXT,
  first_launch_highlights TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Social Media Links Table
CREATE TABLE IF NOT EXISTS public.social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL UNIQUE CHECK (
    platform IN ('Facebook', 'YouTube', 'Instagram', 'WhatsApp', 'Email')
  ),
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Contact Messages Table
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 5 AND 180),
  phone TEXT,
  subject TEXT NOT NULL CHECK (char_length(subject) BETWEEN 3 AND 160),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 10 AND 4000),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Team Members Table
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  specialty TEXT NOT NULL,
  bio TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 9. Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_social_links_updated_at ON public.social_links;
CREATE TRIGGER trg_social_links_updated_at
  BEFORE UPDATE ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_releases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- admin_users: authenticated users may read only their own row
DROP POLICY IF EXISTS "Admins can view own record" ON public.admin_users;
CREATE POLICY "Admins can view own record"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- projects: public reads published; admins full CRUD
DROP POLICY IF EXISTS "Public can view published projects" ON public.projects;
CREATE POLICY "Public can view published projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can insert projects" ON public.projects;
CREATE POLICY "Admins can insert projects"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can update projects" ON public.projects;
CREATE POLICY "Admins can update projects"
  ON public.projects FOR UPDATE
  TO authenticated
  USING (public.is_kck_admin())
  WITH CHECK (public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can delete projects" ON public.projects;
CREATE POLICY "Admins can delete projects"
  ON public.projects FOR DELETE
  TO authenticated
  USING (public.is_kck_admin());

-- project_releases: public reads published; admins full CRUD
DROP POLICY IF EXISTS "Public can view published releases" ON public.project_releases;
CREATE POLICY "Public can view published releases"
  ON public.project_releases FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can insert releases" ON public.project_releases;
CREATE POLICY "Admins can insert releases"
  ON public.project_releases FOR INSERT
  TO authenticated
  WITH CHECK (public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can update releases" ON public.project_releases;
CREATE POLICY "Admins can update releases"
  ON public.project_releases FOR UPDATE
  TO authenticated
  USING (public.is_kck_admin())
  WITH CHECK (public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can delete releases" ON public.project_releases;
CREATE POLICY "Admins can delete releases"
  ON public.project_releases FOR DELETE
  TO authenticated
  USING (public.is_kck_admin());

-- site_settings: public read; admin update/insert
DROP POLICY IF EXISTS "Public can view site settings" ON public.site_settings;
CREATE POLICY "Public can view site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can modify site settings" ON public.site_settings;
CREATE POLICY "Admins can modify site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_kck_admin())
  WITH CHECK (public.is_kck_admin());

-- social_links: public read active; admin full CRUD
DROP POLICY IF EXISTS "Public can view social links" ON public.social_links;
CREATE POLICY "Public can view social links"
  ON public.social_links FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can modify social links" ON public.social_links;
CREATE POLICY "Admins can modify social links"
  ON public.social_links FOR ALL
  TO authenticated
  USING (public.is_kck_admin())
  WITH CHECK (public.is_kck_admin());

-- contact_messages: public can INSERT only; admins read/update/delete
DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public can submit contact messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admins can view contact messages" ON public.contact_messages;
CREATE POLICY "Admins can view contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can update contact messages" ON public.contact_messages;
CREATE POLICY "Admins can update contact messages"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_kck_admin())
  WITH CHECK (public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can delete contact messages" ON public.contact_messages;
CREATE POLICY "Admins can delete contact messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_kck_admin());

-- team_members: public read; admins full CRUD
DROP POLICY IF EXISTS "Public can view team members" ON public.team_members;
CREATE POLICY "Public can view team members"
  ON public.team_members FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can modify team members" ON public.team_members;
CREATE POLICY "Admins can modify team members"
  ON public.team_members FOR ALL
  TO authenticated
  USING (public.is_kck_admin())
  WITH CHECK (public.is_kck_admin());

-- =============================================================================
-- SUPABASE STORAGE BUCKET (kck-media)
-- =============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'kck-media',
  'kck-media',
  TRUE,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view kck-media files" ON storage.objects;
CREATE POLICY "Public can view kck-media files"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'kck-media');

DROP POLICY IF EXISTS "Admins can upload kck-media files" ON storage.objects;
CREATE POLICY "Admins can upload kck-media files"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'kck-media' AND public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can update kck-media files" ON storage.objects;
CREATE POLICY "Admins can update kck-media files"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'kck-media' AND public.is_kck_admin());

DROP POLICY IF EXISTS "Admins can delete kck-media files" ON storage.objects;
CREATE POLICY "Admins can delete kck-media files"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'kck-media' AND public.is_kck_admin());

-- =============================================================================
-- INITIAL SEED DATA (Safe to customize from the Admin Dashboard)
-- =============================================================================
INSERT INTO public.site_settings (
  id, company_name, tagline, hero_headline, hero_intro,
  contact_email, contact_phone, location,
  first_launch_project_slug, first_launch_title, first_launch_subtitle,
  first_launch_description, first_launch_version, first_launch_date,
  first_launch_poster_url, first_launch_download_url, first_launch_highlights
)
VALUES (
  1,
  'KCK GROUP',
  'Innovating Technology, Building Tomorrow.',
  'Building Digital Solutions for Tomorrow.',
  'KCK GROUP designs and ships dependable Android applications, scalable web platforms, tactical mobile games, practical AI systems, and custom business software.',
  'contact@kckgroup.dev',
  '+1 (555) 204-8890',
  'Global Digital Engineering Studio',
  'kck-pulse-mobile',
  'KCK Pulse Mobile',
  'OUR FIRST PROJECT RELEASE',
  'Our inaugural flagship Android application built for fast daily task coordination, offline checklists, and clean operational reporting across distributed teams.',
  'v1.0.0',
  '2026-12-20',
  NULL,
  'https://github.com/kck-group/kck-pulse-mobile/releases',
  ARRAY[
    'Offline-first Android architecture with fast background sync',
    'Clean dark-navy and white adaptive workspace designed for one-handed use',
    'Encrypted local session vault and role-based team checklists',
    'Lightweight APK footprint engineered for mid-range and flagship devices'
  ]
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.social_links (platform, label, url, is_active, sort_order)
VALUES
  ('Facebook', 'Facebook', 'https://facebook.com/kckgroup', TRUE, 1),
  ('YouTube', 'YouTube', 'https://youtube.com/@kckgroup', TRUE, 2),
  ('Instagram', 'Instagram', 'https://instagram.com/kckgroup', TRUE, 3),
  ('WhatsApp', 'WhatsApp', 'https://wa.me/15552048890', TRUE, 4),
  ('Email', 'Email', 'mailto:contact@kckgroup.dev', TRUE, 5)
ON CONFLICT (platform) DO NOTHING;

INSERT INTO public.team_members (name, role, specialty, bio, sort_order)
VALUES
  ('Karthik Chawla', 'Founder & Lead Architect', 'Full-Stack & Cloud Systems', 'Leads technical direction across KCK GROUP products, database architecture, and cross-platform delivery pipelines.', 1),
  ('Rohan Kulkarni', 'Head of Mobile Engineering', 'Android & Kotlin', 'Specializes in offline-first Android applications, performance profiling, and clean Material-inspired interfaces.', 2),
  ('Ananya Nair', 'Product Designer', 'UI/UX & Brand Systems', 'Crafts accessible interfaces, design tokens, and visual launch materials for web and mobile software products.', 3),
  ('Devon Brooks', 'AI & Backend Engineer', 'PostgreSQL & Applied AI', 'Builds secure REST services, Supabase RLS architectures, and practical automation workflows for enterprise clients.', 4)
ON CONFLICT DO NOTHING;

-- Automatically register authorized admin Gmail accounts once created in Supabase Auth -> Users.
-- If you create/sign in with either account AFTER running this script, re-run this INSERT statement in SQL Editor:
INSERT INTO public.admin_users (user_id, email, role)
SELECT id, lower(email), 'super_admin'
FROM auth.users
WHERE lower(email) IN ('sksariful35724@gmail.com', 'sksariful357@gmail.com')
ON CONFLICT (user_id) DO NOTHING;
