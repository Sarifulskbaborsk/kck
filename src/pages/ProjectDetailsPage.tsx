import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Download, Github, Globe, X } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { useAppData } from '../context/AppDataContext';
import { formatDisplayDate, sanitizeExternalUrl } from '../lib/security';

export function ProjectDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { projects, releases, isLoading } = useAppData();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const project = projects.find((p) => p.slug === slug);
  const projectReleases = project
    ? releases.filter((r) => r.project_id === project.id || r.project_name === project.name)
    : [];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
        <div className="h-96 rounded-xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!project) {
    return (
      <section className="max-w-4xl mx-auto px-5 sm:px-8 py-24 text-center">
        <SeoHead title="Project Not Found" description="Requested KCK GROUP project was not found." />
        <h1 className="font-display text-3xl font-bold text-slate-900 mb-3">Project Not Found</h1>
        <p className="text-slate-600 mb-8">
          This project may have been moved or is not currently published.
        </p>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#071120] text-white text-sm font-semibold hover:bg-[#1D6FF2] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to All Projects
        </Link>
      </section>
    );
  }

  const websiteUrl = sanitizeExternalUrl(project.website_url);
  const apkUrl = sanitizeExternalUrl(project.apk_url);
  const githubUrl = sanitizeExternalUrl(project.github_url);
  const screenshots = project.screenshots.filter((s) => Boolean(sanitizeExternalUrl(s)));

  return (
    <>
      <SeoHead title={project.name} description={project.short_description} />

      <section className="bg-[#071120] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            All Projects
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-blue-300 mb-3">
                <span>{project.category}</span>
                <span aria-hidden="true">·</span>
                <span>{project.status}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{project.version}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
                {project.name}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mb-7">
                {project.short_description}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300 mb-8">
                <Calendar className="w-4 h-4 text-blue-400" aria-hidden="true" />
                <span className="tabular-nums">
                  Release Date: {formatDisplayDate(project.release_date)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {apkUrl && (
                  <a
                    href={apkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download APK
                  </a>
                )}
                {websiteUrl && (
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/25 hover:border-white/60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Globe className="w-4 h-4" aria-hidden="true" />
                    Visit Website
                  </a>
                )}
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/25 hover:border-white/60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    GitHub Source
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-white/15 bg-[#0B1A30]">
                <SafeImage
                  src={project.poster_url}
                  alt={`${project.name} poster`}
                  fallbackLabel={project.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-10">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">
                Project Overview
              </h2>
              <p className="text-base text-slate-600 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>

            {project.highlights.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">
                  Key Highlights
                </h2>
                <ul className="divide-y divide-slate-200 border-t border-b border-slate-200">
                  {project.highlights.map((item, idx) => (
                    <li key={idx} className="py-3.5 flex items-start gap-3 text-sm sm:text-base text-slate-700">
                      <span className="font-mono text-xs font-semibold text-[#1D6FF2] pt-1 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {screenshots.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">
                  Screenshots
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {screenshots.map((shot, idx) => (
                    <button
                      key={`${shot}-${idx}`}
                      type="button"
                      onClick={() => setLightboxImage(shot)}
                      className="block rounded-xl overflow-hidden border border-slate-200 hover:border-[#1D6FF2] transition-colors text-left aspect-[16/10] bg-[#071120]"
                    >
                      <SafeImage
                        src={shot}
                        alt={`${project.name} screenshot ${idx + 1}`}
                        fallbackLabel={`Screenshot ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">Project Summary</h2>
              <dl className="space-y-3 text-sm divide-y divide-slate-200">
                <div className="flex justify-between gap-4 pt-1">
                  <dt className="text-slate-500">Category</dt>
                  <dd className="font-medium text-slate-900 text-right">{project.category}</dd>
                </div>
                <div className="flex justify-between gap-4 pt-3">
                  <dt className="text-slate-500">Status</dt>
                  <dd className="font-medium text-slate-900 text-right">{project.status}</dd>
                </div>
                <div className="flex justify-between gap-4 pt-3">
                  <dt className="text-slate-500">Version</dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums text-right">
                    {project.version}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-3">
                  <dt className="text-slate-500">Release Date</dt>
                  <dd className="font-medium text-slate-900 tabular-nums text-right">
                    {formatDisplayDate(project.release_date)}
                  </dd>
                </div>
              </dl>
            </div>

            {projectReleases.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">Related Releases</h2>
                <div className="space-y-4 divide-y divide-slate-100">
                  {projectReleases.map((rel) => (
                    <div key={rel.id} className="pt-3 first:pt-0">
                      <p className="font-mono text-xs text-[#1D6FF2] tabular-nums">
                        {rel.version} · {formatDisplayDate(rel.release_date)}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">{rel.title}</p>
                      <Link
                        to="/releases"
                        className="text-xs font-medium text-slate-500 hover:text-[#1D6FF2] mt-1 inline-block"
                      >
                        Read changelog
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Screenshot preview"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-[#071120]/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close preview"
            className="absolute top-5 right-5 w-11 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl max-h-[85vh] overflow-hidden rounded-xl border border-white/15 bg-[#071120]"
          >
            <SafeImage
              src={lightboxImage}
              alt={`${project.name} enlarged screenshot`}
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
