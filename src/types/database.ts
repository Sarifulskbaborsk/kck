export type ProjectCategory =
  | 'Android Applications'
  | 'Websites'
  | 'Mobile Games'
  | 'AI Projects'
  | 'Business Software'
  | 'Upcoming Projects';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Android Applications',
  'Websites',
  'Mobile Games',
  'AI Projects',
  'Business Software',
  'Upcoming Projects',
];

export type ProjectStatus =
  | 'Planning'
  | 'In Development'
  | 'Testing'
  | 'Ready for Release'
  | 'Released';

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Planning',
  'In Development',
  'Testing',
  'Ready for Release',
  'Released',
];

export interface ProjectRecord {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  version: string;
  release_date: string | null;
  logo_url: string | null;
  poster_url: string | null;
  screenshots: string[];
  website_url: string | null;
  apk_url: string | null;
  github_url: string | null;
  highlights: string[];
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectReleaseRecord {
  id: string;
  project_id: string | null;
  project_name: string;
  version: string;
  title: string;
  announcement: string;
  whats_new: string[];
  poster_url: string | null;
  release_date: string;
  release_type: 'released' | 'upcoming';
  apk_url: string | null;
  website_url: string | null;
  github_url: string | null;
  is_announcement_banner: boolean;
  is_published: boolean;
  created_at: string;
}

export interface SiteSettingsRecord {
  id: number;
  company_name: string;
  tagline: string;
  hero_headline: string;
  hero_intro: string;
  contact_email: string;
  contact_phone: string;
  location: string;
  first_launch_project_slug: string | null;
  first_launch_title: string;
  first_launch_subtitle: string;
  first_launch_description: string;
  first_launch_version: string;
  first_launch_date: string;
  first_launch_poster_url: string | null;
  first_launch_download_url: string | null;
  first_launch_highlights: string[];
  updated_at: string;
}

export type SocialPlatform = 'Facebook' | 'YouTube' | 'Instagram' | 'WhatsApp' | 'Email';

export interface SocialLinkRecord {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  is_active: boolean;
  sort_order: number;
  updated_at: string;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface TeamMemberRecord {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  sort_order: number;
  is_active: boolean;
}
