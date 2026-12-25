import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  checkIsAdminUser,
  fetchProjects,
  fetchReleases,
  fetchSiteSettings,
  fetchSocialLinks,
  fetchTeamMembers,
} from '../lib/api';
import {
  INITIAL_PROJECTS,
  INITIAL_RELEASES,
  INITIAL_SITE_SETTINGS,
  INITIAL_SOCIAL_LINKS,
  INITIAL_TEAM,
} from '../lib/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ProjectRecord,
  ProjectReleaseRecord,
  SiteSettingsRecord,
  SocialLinkRecord,
  TeamMemberRecord,
} from '../types/database';

interface AppDataContextValue {
  settings: SiteSettingsRecord;
  projects: ProjectRecord[];
  releases: ProjectReleaseRecord[];
  socialLinks: SocialLinkRecord[];
  teamMembers: TeamMemberRecord[];
  isLoading: boolean;
  isConfigured: boolean;
  session: Session | null;
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  refreshPublicData: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettingsRecord>(INITIAL_SITE_SETTINGS);
  const [projects, setProjects] = useState<ProjectRecord[]>(INITIAL_PROJECTS);
  const [releases, setReleases] = useState<ProjectReleaseRecord[]>(INITIAL_RELEASES);
  const [socialLinks, setSocialLinks] = useState<SocialLinkRecord[]>(INITIAL_SOCIAL_LINKS);
  const [teamMembers, setTeamMembers] = useState<TeamMemberRecord[]>(INITIAL_TEAM);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const refreshPublicData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const [nextSettings, nextProjects, nextReleases, nextSocials, nextTeam] = await Promise.all([
        fetchSiteSettings(),
        fetchProjects(false),
        fetchReleases(false),
        fetchSocialLinks(),
        fetchTeamMembers(),
      ]);
      setSettings(nextSettings);
      setProjects(nextProjects);
      setReleases(nextReleases);
      setSocialLinks(nextSocials);
      setTeamMembers(nextTeam);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    const verifySession = async (nextSession: Session | null) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession?.user?.id) {
        const emailConfirmed = Boolean(nextSession.user.email_confirmed_at);
        const adminOk = await checkIsAdminUser(
          nextSession.user.id,
          nextSession.user.email,
          emailConfirmed
        );
        if (mounted) {
          setIsAdmin(adminOk);
          setAuthLoading(false);
        }
      } else {
        setIsAdmin(false);
        setAuthLoading(false);
      }
    };

    void supabase.auth.getSession().then(({ data }) => {
      void verifySession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY' && mounted) {
        setIsPasswordRecovery(true);
      }
      if (event === 'SIGNED_OUT' && mounted) {
        setIsPasswordRecovery(false);
      }
      void verifySession(nextSession);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setIsAdmin(false);
    setIsPasswordRecovery(false);
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        settings,
        projects,
        releases,
        socialLinks,
        teamMembers,
        isLoading,
        isConfigured: isSupabaseConfigured,
        session,
        user: session?.user ?? null,
        isAdmin,
        authLoading,
        isPasswordRecovery,
        clearPasswordRecovery,
        refreshPublicData,
        signOut,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}
