import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Download, Calendar, Layers } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { KckLogo } from '../components/KckLogo';
import { TechCanvasBackground } from '../components/TechCanvasBackground';
import { SafeImage } from '../components/SafeImage';
import { ProjectCard } from '../components/ProjectCard';
import { SocialLinksBar } from '../components/SocialLinksBar';
import { useAppData } from '../context/AppDataContext';
import { BRAND_ASSETS } from '../lib/seedData';
import { formatDisplayDate, sanitizeExternalUrl } from '../lib/security';

export function HomePage() {
  const { settings, projects, releases, socialLinks, isLoading } = useAppData();

  const featuredProjects = projects.filter((p) => p.is_featured).slice(0, 4);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 4);
  const latestReleases = releases.slice(0, 3);

  const launchDownloadUrl = sanitizeExternalUrl(settings.first_launch_download_url);
  const launchProjectSlug = settings.first_launch_project_slug || 'kck-pulse-mobile';
  const launchPosterSrc = settings.first_launch_poster_url || BRAND_ASSETS.firstLaunchPoster;

  return (
    <>
      <SeoHead
        title="KCK GROUP – Building Digital Solutions for Tomorrow"
        description="KCK GROUP builds Android applications, modern web platforms, mobile games, AI projects, and business software. Innovating Technology, Building Tomorrow."
      />

      {/* 1. Hero Section — Dark Navy + Animated Technology Mesh + Architectural Visual */}
      <section className="relative overflow-hidden bg-[#071120] text-white">
        <img
          src={BRAND_ASSETS.heroBackdrop}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
          referrerPolicy="no-referrer"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#071120] via-[#071120]/90 to-[#071120]/65"
        />
        <div aria-hidden="true" className="absolute inset-0 kck-grid-pattern" />
        <TechCanvasBackground />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-20 lg:pt-28 lg:pb-24">
          <div className="max-w-3xl kck-animate-in">
            <div className="mb-7">
              <KckLogo variant="light" size="lg" />
            </div>

            <p className="text-sm font-medium text-blue-300 mb-3 tracking-wide">
              {settings.tagline}
            </p>

            <h1 className="font-display font-extrabold tracking-[-0.03em] leading-[1.06] text-white text-balance text-[clamp(2.35rem,5vw,4.1rem)] mb-6">
              {settings.hero_headline}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mb-9">
              {settings.hero_intro}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Explore Projects
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/25 hover:border-white/60 hover:bg-white/5 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Contact Us
              </Link>
            </div>

            <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-300">
                <span>Android Applications</span>
                <span aria-hidden="true" className="text-blue-400">·</span>
                <span>Web Platforms</span>
                <span aria-hidden="true" className="text-blue-400">·</span>
                <span>Mobile Games</span>
                <span aria-hidden="true" className="text-blue-400">·</span>
                <span>AI &amp; Business Software</span>
              </div>
              <SocialLinksBar links={socialLinks} tone="dark" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Company Introduction Band — Clean Crisp White */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#1D6FF2] tracking-wider uppercase mb-2.5">
                Who We Are
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                Engineering software built for everyday reliability.
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                At KCK GROUP, we focus on practical product craft—taking ideas from clear system
                architecture through polished Android APKs, responsive web applications, and secure
                cloud backends powered by PostgreSQL.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#071120] tabular-nums">
                    {projects.length}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">Active Software Projects</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#071120] tabular-nums">
                    {releases.filter((r) => r.release_type === 'released').length}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">Published Releases</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#071120] tabular-nums">
                    6
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">Product Categories</p>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D6FF2] hover:text-[#155CD1] transition-colors"
                >
                  Learn more about KCK GROUP
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Special Section: OUR FIRST PROJECT RELEASE */}
      <section className="bg-[#071120] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Poster Frame */}
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[380px] rounded-xl overflow-hidden border border-white/15 bg-[#0B1A30]">
                <SafeImage
                  src={launchPosterSrc}
                  alt={`${settings.first_launch_title} official launch poster`}
                  fallbackLabel={settings.first_launch_title}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#071120]/90 via-[#071120]/15 to-transparent"
                />
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
                  <KckLogo variant="light" size="sm" />
                </div>
                <div className="absolute bottom-5 left-5 right-5">
                  <p className="font-mono text-xs text-blue-300 tabular-nums mb-1">
                    {settings.first_launch_version} · {formatDisplayDate(settings.first_launch_date)}
                  </p>
                  <p className="font-display text-xl font-bold text-white">
                    {settings.first_launch_title}
                  </p>
                </div>
              </div>
            </div>

            {/* Details Column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-widest text-blue-300 mb-3">
                {settings.first_launch_subtitle || 'OUR FIRST PROJECT RELEASE'}
              </p>

              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white text-balance mb-5">
                {settings.first_launch_title}
              </h2>

              <p className="text-base text-slate-300 leading-relaxed max-w-2xl mb-6">
                {settings.first_launch_description}
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300 mb-7 pb-7 border-b border-white/10">
                <span className="inline-flex items-center gap-2 font-mono tabular-nums">
                  <Layers className="w-4 h-4 text-blue-400" aria-hidden="true" />
                  Version {settings.first_launch_version}
                </span>
                <span className="inline-flex items-center gap-2 tabular-nums">
                  <Calendar className="w-4 h-4 text-blue-400" aria-hidden="true" />
                  Released {formatDisplayDate(settings.first_launch_date)}
                </span>
              </div>

              {settings.first_launch_highlights.length > 0 && (
                <ul className="space-y-2.5 mb-8 text-sm text-slate-200">
                  {settings.first_launch_highlights.slice(0, 4).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-blue-400 pt-0.5 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-center gap-3.5">
                {launchDownloadUrl ? (
                  <a
                    href={launchDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download APK
                  </a>
                ) : (
                  <Link
                    to="/first-release"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    View Release Details
                  </Link>
                )}
                <Link
                  to={`/projects/${launchProjectSlug}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/25 hover:border-white/60 hover:bg-white/5 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  View Project
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/first-release"
                  className="text-sm font-medium text-blue-300 hover:text-white transition-colors px-2 py-2 whitespace-nowrap"
                >
                  Open Launch Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Projects */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#1D6FF2] tracking-wider uppercase mb-2">
                Featured Work
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Selected KCK GROUP Projects
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D6FF2] hover:text-[#155CD1] whitespace-nowrap"
            >
              Browse All Projects
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-96 rounded-xl bg-slate-200/70 animate-pulse border border-slate-200"
                />
              ))}
            </div>
          ) : displayProjects.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-slate-600">No published projects yet. Add one from the Admin Dashboard.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayProjects.map((project) => (
                <ProjectCard key={project.id} project={project} tone="light" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Latest Project Releases */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#1D6FF2] tracking-wider uppercase mb-2">
                Release Log
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Latest Project Releases
              </h2>
            </div>
            <Link
              to="/releases"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D6FF2] hover:text-[#155CD1] whitespace-nowrap"
            >
              View All Releases
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {latestReleases.map((release) => {
              const apkUrl = sanitizeExternalUrl(release.apk_url);
              return (
                <div
                  key={release.id}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                >
                  <div className="md:col-span-3 flex items-center gap-3 text-sm">
                    <span className="font-mono font-semibold text-[#071120] tabular-nums">
                      {release.version}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-slate-500 tabular-nums">
                      {formatDisplayDate(release.release_date)}
                    </span>
                  </div>
                  <div className="md:col-span-6">
                    <p className="text-xs font-medium text-slate-500 mb-0.5">
                      {release.project_name} ·{' '}
                      <span
                        className={
                          release.release_type === 'released'
                            ? 'text-[#1D6FF2]'
                            : 'text-amber-700'
                        }
                      >
                        {release.release_type === 'released' ? 'Released' : 'Upcoming'}
                      </span>
                    </p>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {release.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                      {release.announcement}
                    </p>
                  </div>
                  <div className="md:col-span-3 flex md:justify-end items-center gap-3">
                    {apkUrl ? (
                      <a
                        href={apkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#071120] hover:bg-[#1D6FF2] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        Download APK
                      </a>
                    ) : (
                      <Link
                        to="/releases"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 hover:border-[#071120] text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Release Notes
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Final Contact & Social CTA */}
      <section className="bg-slate-50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="rounded-2xl bg-[#071120] text-white px-7 py-12 sm:px-12 sm:py-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 border border-white/10">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance mb-3">
                Have a software project or partnership in mind?
              </h2>
              <p className="text-slate-300 text-base leading-relaxed mb-6">
                Reach out to the KCK GROUP engineering team for product inquiries, APK support, or
                custom software development.
              </p>
              <SocialLinksBar links={socialLinks} tone="dark" showLabels />
            </div>
            <div className="shrink-0">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Contact Us
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
