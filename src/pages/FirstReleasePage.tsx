import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, Download, Layers } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { KckLogo } from '../components/KckLogo';
import { SafeImage } from '../components/SafeImage';
import { useAppData } from '../context/AppDataContext';
import { BRAND_ASSETS } from '../lib/seedData';
import { formatDisplayDate, sanitizeExternalUrl } from '../lib/security';

export function FirstReleasePage() {
  const { settings, projects } = useAppData();

  const posterSrc = settings.first_launch_poster_url || BRAND_ASSETS.firstLaunchPoster;
  const downloadUrl = sanitizeExternalUrl(settings.first_launch_download_url);
  const linkedProject = projects.find((p) => p.slug === settings.first_launch_project_slug);

  return (
    <>
      <SeoHead
        title={`${settings.first_launch_title} – First Project Release`}
        description={settings.first_launch_description}
      />

      <section className="bg-[#071120] text-white min-h-[82vh]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Large Launch Poster */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#0B1A30] aspect-[3/4]">
                <SafeImage
                  src={posterSrc}
                  alt={`${settings.first_launch_title} launch poster`}
                  fallbackLabel={settings.first_launch_title}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#071120]/90 via-transparent to-[#071120]/40"
                />
                <div className="absolute top-6 left-6">
                  <KckLogo variant="light" size="md" />
                </div>
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-xs font-semibold tracking-widest text-blue-300 uppercase mb-1">
                    {settings.first_launch_subtitle || 'OUR FIRST PROJECT RELEASE'}
                  </p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                    {settings.first_launch_title}
                  </p>
                  <p className="font-mono text-xs text-slate-300 mt-1 tabular-nums">
                    {settings.first_launch_version} · {formatDisplayDate(settings.first_launch_date)}
                  </p>
                </div>
              </div>
            </div>

            {/* Launch Content */}
            <div className="lg:col-span-7 space-y-8 pt-2">
              <div>
                <p className="text-xs font-semibold tracking-widest text-blue-300 uppercase mb-3">
                  {settings.first_launch_subtitle || 'OUR FIRST PROJECT RELEASE'}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-balance mb-5">
                  {settings.first_launch_title}
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                  {settings.first_launch_description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 py-5 border-y border-white/10 text-sm text-slate-200">
                <span className="inline-flex items-center gap-2 font-mono tabular-nums">
                  <Layers className="w-4 h-4 text-blue-400" aria-hidden="true" />
                  Version {settings.first_launch_version}
                </span>
                <span className="inline-flex items-center gap-2 tabular-nums">
                  <Calendar className="w-4 h-4 text-blue-400" aria-hidden="true" />
                  Release Date: {formatDisplayDate(settings.first_launch_date)}
                </span>
              </div>

              {settings.first_launch_highlights.length > 0 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-white mb-4">
                    Launch Highlights
                  </h2>
                  <ul className="space-y-3 text-slate-200 text-sm sm:text-base">
                    {settings.first_launch_highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="font-mono text-xs text-blue-400 pt-1 tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download APK
                  </a>
                )}
                <Link
                  to={linkedProject ? `/projects/${linkedProject.slug}` : '/projects'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/25 hover:border-white/60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  View Project
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
