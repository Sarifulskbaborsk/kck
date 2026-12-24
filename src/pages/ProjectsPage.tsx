import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ProjectCard } from '../components/ProjectCard';
import { useAppData } from '../context/AppDataContext';
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  type ProjectCategory,
  type ProjectStatus,
} from '../types/database';

export function ProjectsPage() {
  const { projects, isLoading } = useAppData();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | ProjectStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (selectedCategory !== 'All' && project.category !== selectedCategory) return false;
      if (selectedStatus !== 'All' && project.status !== selectedStatus) return false;
      if (!query) return true;
      return (
        project.name.toLowerCase().includes(query) ||
        project.short_description.toLowerCase().includes(query) ||
        project.category.toLowerCase().includes(query)
      );
    });
  }, [projects, selectedCategory, selectedStatus, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSearchQuery('');
  };

  const hasFilters =
    selectedCategory !== 'All' || selectedStatus !== 'All' || searchQuery.trim().length > 0;

  return (
    <>
      <SeoHead
        title="All Projects"
        description="Browse KCK GROUP software projects across Android applications, websites, mobile games, AI projects, business software, and upcoming releases."
      />

      <section className="bg-[#071120] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
          <p className="text-xs font-semibold tracking-widest text-blue-300 uppercase mb-3">
            Software Catalog
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
            KCK GROUP Projects
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Explore our released software, active builds, and upcoming roadmap across mobile, web,
            gaming, AI, and enterprise tools.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
          {/* Interactive Filter Toolbar */}
          <div className="space-y-4 mb-10">
            <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects by name or description..."
                  aria-label="Search projects"
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D6FF2] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-semibold text-slate-600" htmlFor="status-filter">
                  Status
                </label>
                <select
                  id="status-filter"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as 'All' | ProjectStatus)}
                  className="min-h-[44px] px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:border-[#1D6FF2] focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  {PROJECT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Category Segmented Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-1" role="tablist" aria-label="Project categories">
              {(['All', ...PROJECT_CATEGORIES] as const).map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#071120] text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs font-medium text-slate-500 mb-5 tabular-nums">
            Showing {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
          </p>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-96 rounded-xl bg-slate-200/70 animate-pulse border border-slate-200"
                />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-14 text-center">
              <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                No matching projects found
              </h2>
              <p className="text-sm text-slate-600 mb-6">
                Try adjusting your search term, category tab, or status filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} tone="light" />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
