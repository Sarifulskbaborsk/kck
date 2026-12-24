import { Link } from 'react-router-dom';
import { ArrowUpRight, Download, Github, Globe } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { formatDisplayDate, sanitizeExternalUrl } from '../lib/security';
import type { ProjectRecord } from '../types/database';

interface ProjectCardProps {
  project: ProjectRecord;
  tone?: 'light' | 'dark';
}

export function ProjectCard({ project, tone = 'light' }: ProjectCardProps) {
  const isDark = tone === 'dark';
  const websiteUrl = sanitizeExternalUrl(project.website_url);
  const apkUrl = sanitizeExternalUrl(project.apk_url);
  const githubUrl = sanitizeExternalUrl(project.github_url);

  const initials = project.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <article
      className={`group flex flex-col rounded-xl overflow-hidden transition-colors duration-200 border ${
        isDark
          ? 'bg-[#0B1A30] border-white/10 hover:border-[#3B82F6]/50'
          : 'bg-white border-slate-200 hover:border-[#1D6FF2]/40'
      }`}
    >
      <Link to={`/projects/${project.slug}`} className="block aspect-[16/10] overflow-hidden bg-[#071120]">
        <SafeImage
          src={project.poster_url}
          alt={`${project.name} cover poster`}
          fallbackLabel={project.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-col flex-1 p-5 sm:p-6">
        {/* Clean unboxed metadata separated by typographic dot */}
        <div
          className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium mb-2.5 ${
            isDark ? 'text-blue-200/80' : 'text-slate-500'
          }`}
        >
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              project.status === 'Released'
                ? isDark
                  ? 'text-blue-300'
                  : 'text-[#1D6FF2]'
                : isDark
                  ? 'text-slate-300'
                  : 'text-slate-700'
            }
          >
            {project.status}
          </span>
          {project.release_date && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatDisplayDate(project.release_date)}</span>
            </>
          )}
        </div>

        <div className="flex items-start gap-3 mb-2.5">
          {project.logo_url ? (
            <SafeImage
              src={project.logo_url}
              alt={`${project.name} icon`}
              fallbackLabel={initials}
              className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200/20"
            />
          ) : (
            <div
              aria-hidden="true"
              className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center text-xs font-display font-bold tracking-tight ${
                isDark
                  ? 'bg-[#1D6FF2]/20 text-blue-200 border border-[#3B82F6]/30'
                  : 'bg-[#071120] text-white'
              }`}
            >
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <h3
              className={`font-display text-lg font-bold tracking-tight leading-snug ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              <Link
                to={`/projects/${project.slug}`}
                className="hover:text-[#1D6FF2] transition-colors"
              >
                {project.name}
              </Link>
            </h3>
            <p className={`text-xs font-mono tabular-nums ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {project.version}
            </p>
          </div>
        </div>

        <p
          className={`text-sm leading-relaxed line-clamp-3 mb-5 flex-1 ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {project.short_description}
        </p>

        <div
          className={`flex flex-wrap items-center justify-between gap-3 pt-4 border-t ${
            isDark ? 'border-white/10' : 'border-slate-100'
          }`}
        >
          <Link
            to={`/projects/${project.slug}`}
            className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              isDark
                ? 'text-blue-300 hover:text-white'
                : 'text-[#1D6FF2] hover:text-[#155CD1]'
            }`}
          >
            View Details
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-2">
            {websiteUrl && (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${project.name} website`}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
                  isDark
                    ? 'border-white/15 text-slate-300 hover:text-white hover:border-blue-400'
                    : 'border-slate-200 text-slate-600 hover:text-[#071120] hover:border-slate-400'
                }`}
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            {apkUrl && (
              <a
                href={apkUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Download ${project.name} Android APK`}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
                  isDark
                    ? 'border-white/15 text-slate-300 hover:text-white hover:border-blue-400'
                    : 'border-slate-200 text-slate-600 hover:text-[#1D6FF2] hover:border-[#1D6FF2]'
                }`}
              >
                <Download className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${project.name} GitHub repository`}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
                  isDark
                    ? 'border-white/15 text-slate-300 hover:text-white hover:border-blue-400'
                    : 'border-slate-200 text-slate-600 hover:text-[#071120] hover:border-slate-400'
                }`}
              >
                <Github className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
