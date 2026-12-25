import { isSupabaseConfigured, supabase, SUPABASE_MEDIA_BUCKET } from './supabase';
import {
  INITIAL_PROJECTS,
  INITIAL_RELEASES,
  INITIAL_SITE_SETTINGS,
  INITIAL_SOCIAL_LINKS,
  INITIAL_TEAM,
} from './seedData';
import {
  isAuthorizedAdminEmail,
  sanitizeExternalUrl,
  sanitizeSocialUrl,
  slugify,
  validateImageUpload,
  type ContactFormInput,
} from './security';
import type {
  ContactMessageRecord,
  ProjectRecord,
  ProjectReleaseRecord,
  SiteSettingsRecord,
  SocialLinkRecord,
  TeamMemberRecord,
} from '../types/database';

function requireSupabase() {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment variables.'
    );
  }
  return supabase;
}

export async function fetchSiteSettings(): Promise<SiteSettingsRecord> {
  if (!supabase || !isSupabaseConfigured) return INITIAL_SITE_SETTINGS;
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  if (error) {
    console.warn('Failed to fetch site settings from Supabase:', error.message);
    return INITIAL_SITE_SETTINGS;
  }
  if (!data) return INITIAL_SITE_SETTINGS;
  return {
    ...INITIAL_SITE_SETTINGS,
    ...data,
    first_launch_poster_url:
      data.first_launch_poster_url ?? INITIAL_SITE_SETTINGS.first_launch_poster_url,
  } as SiteSettingsRecord;
}

export async function fetchProjects(includeUnpublished = false): Promise<ProjectRecord[]> {
  if (!supabase || !isSupabaseConfigured) {
    return includeUnpublished ? INITIAL_PROJECTS : INITIAL_PROJECTS.filter((p) => p.is_published);
  }
  let query = supabase
    .from('projects')
    .select('*')
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });
  if (!includeUnpublished) {
    query = query.eq('is_published', true);
  }
  const { data, error } = await query;
  if (error) {
    console.warn('Failed to fetch projects from Supabase:', error.message);
    return [];
  }
  return (data ?? []) as ProjectRecord[];
}

export async function fetchReleases(includeUnpublished = false): Promise<ProjectReleaseRecord[]> {
  if (!supabase || !isSupabaseConfigured) {
    return includeUnpublished ? INITIAL_RELEASES : INITIAL_RELEASES.filter((r) => r.is_published);
  }
  let query = supabase
    .from('project_releases')
    .select('*')
    .order('release_date', { ascending: false });
  if (!includeUnpublished) {
    query = query.eq('is_published', true);
  }
  const { data, error } = await query;
  if (error) {
    console.warn('Failed to fetch releases from Supabase:', error.message);
    return [];
  }
  return (data ?? []) as ProjectReleaseRecord[];
}

export async function fetchSocialLinks(): Promise<SocialLinkRecord[]> {
  if (!supabase || !isSupabaseConfigured) return INITIAL_SOCIAL_LINKS;
  const { data, error } = await supabase
    .from('social_links')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) {
    console.warn('Failed to fetch social links from Supabase:', error.message);
    return INITIAL_SOCIAL_LINKS;
  }
  return (data && data.length > 0 ? data : INITIAL_SOCIAL_LINKS) as SocialLinkRecord[];
}

export async function fetchTeamMembers(): Promise<TeamMemberRecord[]> {
  if (!supabase || !isSupabaseConfigured) return INITIAL_TEAM;
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  if (error) {
    console.warn('Failed to fetch team members from Supabase:', error.message);
    return INITIAL_TEAM;
  }
  return (data && data.length > 0 ? data : INITIAL_TEAM) as TeamMemberRecord[];
}

export async function submitContactMessage(input: ContactFormInput): Promise<void> {
  const client = requireSupabase();
  const payload = {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim() || null,
    subject: input.subject.trim(),
    message: input.message.trim(),
  };
  const { error } = await client.from('contact_messages').insert([payload]);
  if (error) {
    throw new Error(error.message || 'Unable to submit your message. Please try again.');
  }
}

export interface AdminCheckResult {
  isAdmin: boolean;
  reason?: 'unconfigured' | 'unverified' | 'not_authorized' | 'missing_table' | 'missing_row' | 'rls_error';
  message?: string;
}

export async function checkAdminStatus(
  userId: string,
  email?: string | null,
  emailConfirmed = false
): Promise<AdminCheckResult> {
  if (!supabase || !isSupabaseConfigured) {
    return { isAdmin: false, reason: 'unconfigured', message: 'Supabase is not configured.' };
  }
  if (!userId || !isAuthorizedAdminEmail(email)) {
    return {
      isAdmin: false,
      reason: 'not_authorized',
      message: 'This account does not have Admin Dashboard access.',
    };
  }
  if (!emailConfirmed) {
    return {
      isAdmin: false,
      reason: 'unverified',
      message: 'Please verify your email address from your inbox to continue.',
    };
  }

  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id, email')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    const msg = error.message || '';
    if (error.code === 'PGRST205' || msg.toLowerCase().includes('schema cache') || error.code === '42P01') {
      return {
        isAdmin: false,
        reason: 'missing_table',
        message:
          'Table public.admin_users does not exist in Supabase yet. Copy the SQL below and run it in Supabase SQL Editor.',
      };
    }
    return {
      isAdmin: false,
      reason: 'rls_error',
      message: `Supabase returned an error reading public.admin_users (${error.code || 'error'}): ${msg}`,
    };
  }

  if (!data?.user_id) {
    return {
      isAdmin: false,
      reason: 'missing_row',
      message:
        'Your email is verified, but it is not added to public.admin_users yet. Tap "Copy Admin SQL", run it in Supabase SQL Editor, then tap "Recheck Access".',
    };
  }

  if (!isAuthorizedAdminEmail(data.email as string | null | undefined)) {
    return {
      isAdmin: false,
      reason: 'not_authorized',
      message: 'The admin_users record does not match the authorized admin email.',
    };
  }

  return { isAdmin: true };
}

export async function checkIsAdminUser(
  userId: string,
  email?: string | null,
  emailConfirmed = false
): Promise<boolean> {
  const result = await checkAdminStatus(userId, email, emailConfirmed);
  return result.isAdmin;
}

export async function uploadMediaFile(file: File, folder: string): Promise<string> {
  const validationError = validateImageUpload(file);
  if (validationError) {
    throw new Error(validationError);
  }
  const client = requireSupabase();
  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, '').toLowerCase() || 'uploads';
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const filePath = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await client.storage
    .from(SUPABASE_MEDIA_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Image upload failed. Verify storage bucket policies.');
  }

  const { data } = client.storage.from(SUPABASE_MEDIA_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Could not resolve uploaded file URL.');
  }
  return data.publicUrl;
}

export async function saveProject(
  input: Omit<ProjectRecord, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<ProjectRecord> {
  const client = requireSupabase();
  const cleanSlug = slugify(input.slug || input.name) || `project-${Date.now()}`;
  const payload = {
    slug: cleanSlug,
    name: input.name.trim(),
    short_description: input.short_description.trim(),
    description: input.description.trim(),
    category: input.category,
    status: input.status,
    version: input.version.trim() || '1.0.0',
    release_date: input.release_date || null,
    logo_url: sanitizeExternalUrl(input.logo_url),
    poster_url: sanitizeExternalUrl(input.poster_url),
    screenshots: input.screenshots
      .map((s) => sanitizeExternalUrl(s))
      .filter((s): s is string => Boolean(s)),
    website_url: sanitizeExternalUrl(input.website_url),
    apk_url: sanitizeExternalUrl(input.apk_url),
    github_url: sanitizeExternalUrl(input.github_url),
    highlights: input.highlights.map((h) => h.trim()).filter(Boolean),
    is_featured: Boolean(input.is_featured),
    is_published: Boolean(input.is_published),
  };

  if (input.id) {
    const { data, error } = await client
      .from('projects')
      .update(payload)
      .eq('id', input.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as ProjectRecord;
  }

  const { data, error } = await client.from('projects').insert([payload]).select('*').single();
  if (error) throw new Error(error.message);
  return data as ProjectRecord;
}

export async function deleteProject(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('projects').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function saveRelease(
  input: Omit<ProjectReleaseRecord, 'id' | 'created_at'> & { id?: string }
): Promise<ProjectReleaseRecord> {
  const client = requireSupabase();
  const payload = {
    project_id: input.project_id || null,
    project_name: input.project_name.trim(),
    version: input.version.trim(),
    title: input.title.trim(),
    announcement: input.announcement.trim(),
    whats_new: input.whats_new.map((line) => line.trim()).filter(Boolean),
    poster_url: sanitizeExternalUrl(input.poster_url),
    release_date: input.release_date,
    release_type: input.release_type,
    apk_url: sanitizeExternalUrl(input.apk_url),
    website_url: sanitizeExternalUrl(input.website_url),
    github_url: sanitizeExternalUrl(input.github_url),
    is_announcement_banner: Boolean(input.is_announcement_banner),
    is_published: Boolean(input.is_published),
  };

  if (input.id) {
    const { data, error } = await client
      .from('project_releases')
      .update(payload)
      .eq('id', input.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as ProjectReleaseRecord;
  }

  const { data, error } = await client
    .from('project_releases')
    .insert([payload])
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as ProjectReleaseRecord;
}

export async function deleteRelease(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('project_releases').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function saveSiteSettings(
  input: Partial<SiteSettingsRecord>
): Promise<SiteSettingsRecord> {
  const client = requireSupabase();
  const payload = {
    id: 1,
    company_name: input.company_name?.trim() || 'KCK GROUP',
    tagline: input.tagline?.trim() || 'Innovating Technology, Building Tomorrow.',
    hero_headline: input.hero_headline?.trim() || 'Building Digital Solutions for Tomorrow.',
    hero_intro: input.hero_intro?.trim() || '',
    contact_email: input.contact_email?.trim() || '',
    contact_phone: input.contact_phone?.trim() || '',
    location: input.location?.trim() || '',
    first_launch_project_slug: input.first_launch_project_slug?.trim() || null,
    first_launch_title: input.first_launch_title?.trim() || '',
    first_launch_subtitle: input.first_launch_subtitle?.trim() || 'OUR FIRST PROJECT RELEASE',
    first_launch_description: input.first_launch_description?.trim() || '',
    first_launch_version: input.first_launch_version?.trim() || 'v1.0.0',
    first_launch_date: input.first_launch_date || new Date().toISOString().slice(0, 10),
    first_launch_poster_url: sanitizeExternalUrl(input.first_launch_poster_url),
    first_launch_download_url: sanitizeExternalUrl(input.first_launch_download_url),
    first_launch_highlights: (input.first_launch_highlights ?? [])
      .map((line) => line.trim())
      .filter(Boolean),
  };

  const { data, error } = await client
    .from('site_settings')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as SiteSettingsRecord;
}

export async function saveSocialLink(link: {
  id?: string;
  platform: SocialLinkRecord['platform'];
  label: string;
  url: string;
  is_active: boolean;
  sort_order: number;
}): Promise<SocialLinkRecord> {
  const client = requireSupabase();
  const safeUrl = sanitizeSocialUrl(link.url);
  if (!safeUrl) {
    throw new Error(`Please provide a valid URL (https:// or mailto:) for ${link.platform}.`);
  }
  const { data, error } = await client
    .from('social_links')
    .upsert(
      {
        platform: link.platform,
        label: link.label.trim() || link.platform,
        url: safeUrl,
        is_active: link.is_active,
        sort_order: link.sort_order,
      },
      { onConflict: 'platform' }
    )
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as SocialLinkRecord;
}

export async function fetchContactMessages(): Promise<ContactMessageRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as ContactMessageRecord[];
}

export async function toggleMessageRead(id: string, isRead: boolean): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('contact_messages')
    .update({ is_read: isRead })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteContactMessage(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
