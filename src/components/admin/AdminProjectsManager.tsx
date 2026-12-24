import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import { SafeImage } from '../SafeImage';
import { deleteProject, saveProject, uploadMediaFile } from '../../lib/api';
import { formatDisplayDate, slugify } from '../../lib/security';
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  type ProjectCategory,
  type ProjectRecord,
  type ProjectStatus,
} from '../../types/database';

interface AdminProjectsManagerProps {
  projects: ProjectRecord[];
  onChanged: () => Promise<void>;
}

interface ProjectFormState {
  id?: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  version: string;
  release_date: string;
  logo_url: string;
  poster_url: string;
  screenshots: string[];
  website_url: string;
  apk_url: string;
  github_url: string;
  highlightsText: string;
  is_featured: boolean;
  is_published: boolean;
}

const EMPTY_FORM: ProjectFormState = {
  name: '',
  slug: '',
  short_description: '',
  description: '',
  category: 'Android Applications',
  status: 'In Development',
  version: 'v1.0.0',
  release_date: '',
  logo_url: '',
  poster_url: '',
  screenshots: [],
  website_url: '',
  apk_url: '',
  github_url: '',
  highlightsText: '',
  is_featured: false,
  is_published: true,
};

function toFormState(project: ProjectRecord): ProjectFormState {
  return {
    id: project.id,
    name: project.name,
    slug: project.slug,
    short_description: project.short_description,
    description: project.description,
    category: project.category,
    status: project.status,
    version: project.version,
    release_date: project.release_date ?? '',
    logo_url: project.logo_url ?? '',
    poster_url: project.poster_url ?? '',
    screenshots: project.screenshots ?? [],
    website_url: project.website_url ?? '',
    apk_url: project.apk_url ?? '',
    github_url: project.github_url ?? '',
    highlightsText: (project.highlights ?? []).join('\n'),
    is_featured: project.is_featured,
    is_published: project.is_published,
  };
}

export function AdminProjectsManager({ projects, onChanged }: AdminProjectsManagerProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [uploading, setUploading] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const openNew = () => {
    setForm(EMPTY_FORM);
    setFeedback(null);
    setEditing(true);
  };

  const openEdit = (project: ProjectRecord) => {
    setForm(toFormState(project));
    setFeedback(null);
    setEditing(true);
  };

  const handleUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    target: 'poster' | 'logo' | 'screenshots'
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(target);
    setFeedback(null);
    try {
      if (target === 'screenshots') {
        const urls: string[] = [];
        for (const file of Array.from(files)) {
          const url = await uploadMediaFile(file, 'screenshots');
          urls.push(url);
        }
        setForm((prev) => ({ ...prev, screenshots: [...prev.screenshots, ...urls] }));
      } else {
        const url = await uploadMediaFile(files[0], target === 'poster' ? 'posters' : 'logos');
        setForm((prev) =>
          target === 'poster' ? { ...prev, poster_url: url } : { ...prev, logo_url: url }
        );
      }
      setFeedback({ type: 'ok', text: 'Image uploaded to Supabase Storage.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Upload failed.',
      });
    } finally {
      setUploading(null);
      e.target.value = '';
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await saveProject({
        id: form.id,
        name: form.name,
        slug: form.slug || slugify(form.name),
        short_description: form.short_description,
        description: form.description,
        category: form.category,
        status: form.status,
        version: form.version,
        release_date: form.release_date || null,
        logo_url: form.logo_url || null,
        poster_url: form.poster_url || null,
        screenshots: form.screenshots,
        website_url: form.website_url || null,
        apk_url: form.apk_url || null,
        github_url: form.github_url || null,
        highlights: form.highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
        is_featured: form.is_featured,
        is_published: form.is_published,
      });
      await onChanged();
      setEditing(false);
      setFeedback({ type: 'ok', text: 'Project saved successfully.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not save project.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: ProjectRecord) => {
    setFeedback(null);
    try {
      await deleteProject(project.id);
      setConfirmDeleteId(null);
      await onChanged();
      setFeedback({ type: 'ok', text: `Deleted "${project.name}".` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not delete project.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Projects</h2>
          <p className="text-sm text-slate-600">
            Add, edit, upload posters &amp; screenshots, and manage project statuses and links.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add New Project
          </button>
        )}
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`rounded-lg px-4 py-3 text-sm border ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {editing ? (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {form.id ? 'Edit Project' : 'New Project'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Close form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Project Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    name: e.target.value,
                    slug: prev.id ? prev.slug : slugify(e.target.value),
                  }))
                }
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">URL Slug *</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm font-mono focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#1D6FF2] focus:outline-none"
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Status *</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#1D6FF2] focus:outline-none"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Version</label>
              <input
                type="text"
                value={form.version}
                onChange={(e) => setForm({ ...form, version: e.target.value })}
                placeholder="v1.0.0"
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm font-mono focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Release Date</label>
              <input
                type="date"
                value={form.release_date}
                onChange={(e) => setForm({ ...form, release_date: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Short Description *</label>
            <input
              type="text"
              required
              maxLength={300}
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Description *</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Highlights (one per line)
            </label>
            <textarea
              rows={3}
              value={form.highlightsText}
              onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
              placeholder="Offline-first Android architecture&#10;Fast background sync"
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>

          {/* Uploads */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-200">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">Project Poster / Cover</label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={form.poster_url}
                  onChange={(e) => setForm({ ...form, poster_url: e.target.value })}
                  placeholder="https://... or upload image"
                  className="flex-1 min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
                />
                <label className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  {uploading === 'poster' ? 'Uploading...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml"
                    className="sr-only"
                    onChange={(e) => void handleUpload(e, 'poster')}
                  />
                </label>
              </div>
              {form.poster_url && (
                <div className="h-28 w-48 rounded-lg overflow-hidden border border-slate-200">
                  <SafeImage src={form.poster_url} alt="Poster preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">Project Logo</label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={form.logo_url}
                  onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                  placeholder="https://... or upload logo"
                  className="flex-1 min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
                />
                <label className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  {uploading === 'logo' ? 'Uploading...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml"
                    className="sr-only"
                    onChange={(e) => void handleUpload(e, 'logo')}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">Screenshots</label>
              <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {uploading === 'screenshots' ? 'Uploading...' : 'Upload Screenshots'}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => void handleUpload(e, 'screenshots')}
                />
              </label>
            </div>
            {form.screenshots.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {form.screenshots.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative w-28 h-20 rounded-lg overflow-hidden border border-slate-200">
                    <SafeImage src={url} alt={`Screenshot ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          screenshots: prev.screenshots.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove screenshot"
                      className="absolute top-1 right-1 w-6 h-6 rounded bg-black/70 text-white flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Website Link</label>
              <input
                type="url"
                value={form.website_url}
                onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                placeholder="https://..."
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Android APK Download Link</label>
              <input
                type="url"
                value={form.apk_url}
                onChange={(e) => setForm({ ...form, apk_url: e.target.value })}
                placeholder="https://.../app.apk"
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">GitHub Source Link</label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                className="w-4 h-4 accent-[#1D6FF2]"
              />
              Published on public website
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="w-4 h-4 accent-[#1D6FF2]"
              />
              Featured on Homepage
            </label>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-6 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {saving ? 'Saving...' : 'Save Project'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="min-h-[42px] px-5 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">Release Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {projects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-4 text-center text-slate-500">
                      No projects yet. Click &ldquo;Add New Project&rdquo; to create your first entry.
                    </td>
                  </tr>
                ) : (
                  projects.map((project) => (
                    <tr key={project.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{project.name}</div>
                        <div className="text-xs text-slate-500">
                          {project.is_published ? 'Published' : 'Draft'}
                          {project.is_featured ? ' · Featured' : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{project.category}</td>
                      <td className="py-3 px-4 text-slate-800 whitespace-nowrap">{project.status}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {project.version}
                      </td>
                      <td className="py-3 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                        {formatDisplayDate(project.release_date)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {confirmDeleteId === project.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleDelete(project)}
                                className="h-8 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => openEdit(project)}
                                aria-label={`Edit ${project.name}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:text-[#1D6FF2] hover:border-[#1D6FF2]"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(project.id)}
                                aria-label={`Delete ${project.name}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
