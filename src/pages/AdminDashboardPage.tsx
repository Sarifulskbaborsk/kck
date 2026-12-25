import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { KckLogo } from '../components/KckLogo';
import { AdminProjectsManager } from '../components/admin/AdminProjectsManager';
import { AdminReleasesManager } from '../components/admin/AdminReleasesManager';
import { AdminFirstLaunchEditor } from '../components/admin/AdminFirstLaunchEditor';
import { AdminMessagesPanel } from '../components/admin/AdminMessagesPanel';
import { AdminSettingsPanel } from '../components/admin/AdminSettingsPanel';
import { useAppData } from '../context/AppDataContext';
import {
  fetchContactMessages,
  fetchProjects,
  fetchReleases,
} from '../lib/api';
import { AuthPage } from './AuthPage';
import { isAuthorizedAdminEmail } from '../lib/security';
import type {
  ContactMessageRecord,
  ProjectRecord,
  ProjectReleaseRecord,
} from '../types/database';

type AdminTab = 'overview' | 'projects' | 'releases' | 'launch' | 'messages' | 'settings';

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'releases', label: 'Releases', icon: Megaphone },
  { id: 'launch', label: 'Launch Poster', icon: ImageIcon },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Social & Settings', icon: Settings },
];

export function AdminDashboardPage() {
  const {
    settings,
    socialLinks,
    user,
    isAdmin,
    authLoading,
    isConfigured,
    refreshPublicData,
    signOut,
  } = useAppData();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [adminProjects, setAdminProjects] = useState<ProjectRecord[]>([]);
  const [adminReleases, setAdminReleases] = useState<ProjectReleaseRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    setDataLoading(true);
    setLoadError(null);
    try {
      const [projData, relData, msgData] = await Promise.all([
        fetchProjects(true),
        fetchReleases(true),
        fetchContactMessages(),
      ]);
      setAdminProjects(projData);
      setAdminReleases(relData);
      setMessages(msgData);
      await refreshPublicData();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
    } finally {
      setDataLoading(false);
    }
  }, [refreshPublicData]);

  const isAuthorized = Boolean(
    user &&
      isAdmin &&
      isAuthorizedAdminEmail(user.email) &&
      Boolean(user.email_confirmed_at)
  );

  useEffect(() => {
    if (!authLoading && isAuthorized) {
      void loadAdminData();
    }
  }, [authLoading, isAuthorized, loadAdminData]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#071120] text-slate-300 flex items-center justify-center text-sm">
        Verifying administrator access...
      </div>
    );
  }

  // Unauthenticated or unconfigured visitors see the unified Admin Portal login directly at /admin
  if (!isConfigured || !user) {
    return <AuthPage adminPortal />;
  }

  // Signed-in non-admin users are strictly denied access to the Admin Dashboard
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#071120] text-white flex items-center justify-center px-5">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0B1A30] p-8 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-red-500/15 border border-red-400/30 text-red-300 mx-auto">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold">Admin Access Required</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Signed in as <strong>{user.email}</strong>.{' '}
              {!user.email_confirmed_at
                ? 'Please verify your email address before accessing the Admin Portal.'
                : isAuthorizedAdminEmail(user.email)
                  ? 'Your admin email is verified, but it must also be registered in public.admin_users in Supabase.'
                  : 'Only the authorized KCK GROUP administrator account can open this dashboard.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className="min-h-[42px] px-5 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors"
            >
              Return Home
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="min-h-[42px] px-5 rounded-lg border border-white/20 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => !m.is_read).length;
  const releasedCount = adminProjects.filter((p) => p.status === 'Released').length;

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const renderSidebar = () => (
    <div className="flex flex-col h-full bg-[#071120] text-white border-r border-white/10">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <Link to="/" aria-label="View public KCK GROUP site">
          <KckLogo variant="light" size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Admin navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#1D6FF2] text-white'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {item.label}
              </span>
              {item.id === 'messages' && unreadCount > 0 && (
                <span className="font-mono text-xs tabular-nums opacity-90">{unreadCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="px-2">
          <p className="text-xs font-medium text-white truncate">{user.email}</p>
          <p className="text-xs text-slate-400">Administrator</p>
        </div>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] rounded-lg border border-white/15 hover:bg-white/10 text-xs font-semibold text-slate-200 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <SeoHead
        title="Admin Dashboard"
        description="Manage KCK GROUP projects, releases, launch posters, social links, and contact messages."
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebar()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 h-full">{renderSidebar()}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm font-semibold text-slate-900 truncate">
              Admin / {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </p>
          </div>
          <Link
            to="/"
            className="px-3.5 py-2 rounded-lg border border-slate-200 hover:border-slate-400 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
          >
            View Live Site
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {loadError && (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {loadError}
            </div>
          )}

          {dataLoading && activeTab === 'overview' ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 rounded-xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : activeTab === 'overview' ? (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  KCK GROUP Overview
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Live database summary connected to Supabase PostgreSQL.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Total Projects</p>
                  <p className="font-display text-3xl font-bold text-[#071120] mt-2 tabular-nums">
                    {adminProjects.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Released Projects</p>
                  <p className="font-display text-3xl font-bold text-[#1D6FF2] mt-2 tabular-nums">
                    {releasedCount}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Release Entries</p>
                  <p className="font-display text-3xl font-bold text-[#071120] mt-2 tabular-nums">
                    {adminReleases.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Unread Messages</p>
                  <p className="font-display text-3xl font-bold text-[#071120] mt-2 tabular-nums">
                    {unreadCount}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-slate-900">Quick Actions</h2>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('projects')}
                      className="px-4 py-2 rounded-lg bg-[#1D6FF2] text-white text-xs font-semibold hover:bg-[#155CD1]"
                    >
                      Manage Projects
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('launch')}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50"
                    >
                      Update Launch Poster
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('messages')}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50"
                    >
                      Read Inbox ({unreadCount})
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Active First Launch
                  </h2>
                  <p className="text-sm font-semibold text-[#1D6FF2]">
                    {settings.first_launch_title} ({settings.first_launch_version})
                  </p>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {settings.first_launch_description}
                  </p>
                </div>
              </div>
            </div>
          ) : activeTab === 'projects' ? (
            <AdminProjectsManager projects={adminProjects} onChanged={loadAdminData} />
          ) : activeTab === 'releases' ? (
            <AdminReleasesManager
              releases={adminReleases}
              projects={adminProjects}
              onChanged={loadAdminData}
            />
          ) : activeTab === 'launch' ? (
            <AdminFirstLaunchEditor
              settings={settings}
              projects={adminProjects}
              onSaved={loadAdminData}
            />
          ) : activeTab === 'messages' ? (
            <AdminMessagesPanel messages={messages} onChanged={loadAdminData} />
          ) : (
            <AdminSettingsPanel
              settings={settings}
              socialLinks={socialLinks}
              onSaved={loadAdminData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
