import { useState, useEffect, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { KckLogo } from './KckLogo';
import { SocialLinksBar } from './SocialLinksBar';
import { useAppData } from '../context/AppDataContext';

const PRIMARY_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/projects', label: 'Projects' },
  { to: '/releases', label: 'Releases' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings, socialLinks, user, isAdmin, signOut } = useAppData();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Bar Contract: strictly 3 zones — [Brand] — [5 single-line links] — [1 primary action] */}
      <header className="sticky top-0 z-40 bg-[#071120]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <Link to="/" aria-label="KCK GROUP Home" className="shrink-0 whitespace-nowrap">
            <KckLogo variant="light" size="md" />
          </Link>

          {/* Zone 2: Primary navigation (5 concise single-line links) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#3B82F6]'
                      : 'text-slate-300 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="hidden md:flex items-center shrink-0">
            {isAdmin ? (
              <Link
                to="/admin"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D6FF2] hover:bg-[#155CD1] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Dashboard
              </Link>
            ) : user ? (
              <button
                type="button"
                onClick={() => void signOut()}
                className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/admin/login"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D6FF2] hover:bg-[#155CD1] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#071120] px-5 py-4 space-y-1">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1D6FF2]/15 text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/first-release"
              className={({ isActive }) =>
                `flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1D6FF2]/15 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              First Release
            </NavLink>
            <div className="pt-3 mt-2 border-t border-white/10">
              {isAdmin ? (
                <Link
                  to="/admin"
                  className="flex items-center justify-center w-full min-h-[44px] rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors"
                >
                  Admin Dashboard
                </Link>
              ) : user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="flex items-center justify-center w-full min-h-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
                >
                  Sign Out
                </button>
              ) : (
                <Link
                  to="/admin/login"
                  className="flex items-center justify-center w-full min-h-[44px] rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors"
                >
                  Sign In / Sign Up
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Quiet Dark Navy Footer */}
      <footer className="bg-[#071120] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <KckLogo variant="light" size="md" />
              <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
                {settings.tagline} Engineering reliable Android applications, modern websites,
                mobile games, AI tools, and business software.
              </p>
              <div className="pt-1">
                <SocialLinksBar links={socialLinks} tone="dark" />
              </div>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-white">Company</h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-white">Software</h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/projects" className="hover:text-white transition-colors">
                    All Projects
                  </Link>
                </li>
                <li>
                  <Link to="/releases" className="hover:text-white transition-colors">
                    Project Releases
                  </Link>
                </li>
                <li>
                  <Link to="/first-release" className="hover:text-white transition-colors">
                    First Launch
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-white">Get in Touch</h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="hover:text-white transition-colors break-all"
                  >
                    {settings.contact_email}
                  </a>
                </li>
                <li className="tabular-nums">{settings.contact_phone}</li>
                <li>{settings.location}</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} {settings.company_name}. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <Link to="/projects" className="hover:text-white transition-colors">
                Software Catalog
              </Link>
              <Link
                to={isAdmin ? '/admin' : '/admin/login'}
                className="hover:text-white transition-colors"
              >
                {isAdmin ? 'Admin Dashboard' : 'Sign In'}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
