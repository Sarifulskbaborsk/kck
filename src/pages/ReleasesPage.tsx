import { useState } from 'react';
import { Calendar, Download, Github, Globe } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { useAppData } from '../context/AppDataContext';
import { formatDisplayDate, sanitizeExternalUrl } from '../lib/security';

export function ReleasesPage() {
  const { releases } = useAppData();
  const [filter, setFilter] = useState<'all' | 'released' | 'upcoming'>('all');

  const bannerRelease = releases.find((r) => r.is_announcement_banner) || releases[0];
  const visibleReleases = releases.filter((r) =>
    filter === 'all' ? true : r.release_type === filter
  );

  return (
    <>
      <SeoHead
        title="Project Releases"
        description="Track KCK GROUP latest software releases, upcoming launches, version changelogs, and Android APK downloads."
      />

      <section className="bg-[#071120] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
          <p className="text-xs font-semibold tracking-widest text-blue-300 uppercase mb-3">
            Release Notes
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Project Releases
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Official release announcements, version history, upcoming launches, and direct download
            links for KCK GROUP software.
          </p>

          {bannerRelease && (
            <div className="mt-10 rounded-xl border border-[#3B82F6]/30 bg-[#0B1A30] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-blue-300">
                  Featured Announcement · {bannerRelease.project_name} ·{' '}
                  <span className="font-mono">{bannerRelease.version}</span>
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {bannerRelease.title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {bannerRelease.announcement}
                </p>
              </div>
              {sanitizeExternalUrl(bannerRelease.apk_url) && (
                <a
                  href={sanitizeExternalUrl(bannerRelease.apk_url)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Download APK
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="bg-slate-50 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
          <div className="flex flex-wrap items-center gap-2 mb-10" role="tablist" aria-label="Release filter">
            {(
              [
                { id: 'all', label: 'All Releases' },
                { id: 'released', label: 'Latest Releases' },
                { id: 'upcoming', label: 'Upcoming Releases' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#071120] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {visibleReleases.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-slate-600">No releases match this filter yet.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {visibleReleases.map((release) => {
                const apkUrl = sanitizeExternalUrl(release.apk_url);
                const websiteUrl = sanitizeExternalUrl(release.website_url);
                const githubUrl = sanitizeExternalUrl(release.github_url);

                return (
                  <article
                    key={release.id}
                    className="rounded-xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                  >
                    <div className="lg:col-span-4 bg-[#071120] aspect-[16/10] lg:aspect-auto min-h-[220px]">
                      <SafeImage
                        src={release.poster_url}
                        alt={`${release.project_name} ${release.version} launch poster`}
                        fallbackLabel={`${release.project_name} ${release.version}`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 mb-2">
                          <span className="font-semibold text-slate-900">
                            {release.project_name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#1D6FF2] font-semibold">
                            {release.version}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              release.release_type === 'released'
                                ? 'text-[#1D6FF2]'
                                : 'text-amber-700'
                            }
                          >
                            {release.release_type === 'released' ? 'Released' : 'Upcoming'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            {formatDisplayDate(release.release_date)}
                          </span>
                        </div>

                        <h2 className="font-display text-2xl font-bold text-slate-900 mb-3">
                          {release.title}
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5">
                          {release.announcement}
                        </p>

                        {release.whats_new.length > 0 && (
                          <div className="mb-6">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                              What’s New
                            </h3>
                            <ul className="space-y-1.5 text-sm text-slate-700">
                              {release.whats_new.map((note, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                  <span className="font-mono text-xs text-[#1D6FF2] pt-0.5 tabular-nums">
                                    0{idx + 1}.
                                  </span>
                                  <span>{note}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
                        {apkUrl && (
                          <a
                            href={apkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            Download APK
                          </a>
                        )}
                        {websiteUrl && (
                          <a
                            href={websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 hover:border-slate-400 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                            Website
                          </a>
                        )}
                        {githubUrl && (
                          <a
                            href={githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 hover:border-slate-400 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            <Github className="w-3.5 h-3.5" aria-hidden="true" />
                            GitHub Repository
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
