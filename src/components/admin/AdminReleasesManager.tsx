import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import { deleteRelease, saveRelease, uploadMediaFile } from '../../lib/api';
import { formatDisplayDate } from '../../lib/security';
import type { ProjectRecord, ProjectReleaseRecord } from '../../types/database';

interface AdminReleasesManagerProps {
  releases: ProjectReleaseRecord[];
  projects: ProjectRecord[];
  onChanged: () => Promise<void>;
}

interface ReleaseFormState {
  id?: string;
  project_id: string;
  project_name: string;
  version: string;
  title: string;
  announcement: string;
  whatsNewText: string;
  poster_url: string;
  release_date: string;
  release_type: 'released' | 'upcoming';
  apk_url: string;
  website_url: string;
  github_url: string;
  is_announcement_banner: boolean;
  is_published: boolean;
}

const EMPTY_RELEASE: ReleaseFormState = {
  project_id: '',
  project_name: '',
  version: 'v1.0.0',
  title: '',
  announcement: '',
  whatsNewText: '',
  poster_url: '',
  release_date: new Date().toISOString().slice(0, 10),
  release_type: 'released',
  apk_url: '',
  website_url: '',
  github_url: '',
  is_announcement_banner: false,
  is_published: true,
};

export function AdminReleasesManager({ releases, projects, onChanged }: AdminReleasesManagerProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ReleaseFormState>(EMPTY_RELEASE);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const openNew = () => {
    setForm(EMPTY_RELEASE);
    setFeedback(null);
    setEditing(true);
  };

  const openEdit = (release: ProjectReleaseRecord) => {
    setForm({
      id: release.id,
      project_id: release.project_id ?? '',
      project_name: release.project_name,
      version: release.version,
      title: release.title,
      announcement: release.announcement,
      whatsNewText: (release.whats_new ?? []).join('\n'),
      poster_url: release.poster_url ?? '',
      release_date: release.release_date,
      release_type: release.release_type,
      apk_url: release.apk_url ?? '',
      website_url: release.website_url ?? '',
      github_url: release.github_url ?? '',
      is_announcement_banner: release.is_announcement_banner,
      is_published: release.is_published,
    });
    setFeedback(null);
    setEditing(true);
  };

  const handleUploadPoster = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const url = await uploadMediaFile(file, 'releases');
      setForm((prev) => ({ ...prev, poster_url: url }));
      setFeedback({ type: 'ok', text: 'Release poster uploaded.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await saveRelease({
        id: form.id,
        project_id: form.project_id || null,
        project_name: form.project_name,
        version: form.version,
        title: form.title,
        announcement: form.announcement,
        whats_new: form.whatsNewText.split('\n').map((s) => s.trim()).filter(Boolean),
        poster_url: form.poster_url || null,
        release_date: form.release_date,
        release_type: form.release_type,
        apk_url: form.apk_url || null,
        website_url: form.website_url || null,
        github_url: form.github_url || null,
        is_announcement_banner: form.is_announcement_banner,
        is_published: form.is_published,
      });
      await onChanged();
      setEditing(false);
      setFeedback({ type: 'ok', text: 'Release saved successfully.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (release: ProjectReleaseRecord) => {
    try {
      await deleteRelease(release.id);
      setConfirmDeleteId(null);
      await onChanged();
      setFeedback({ type: 'ok', text: 'Release deleted.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Releases &amp; Announcements
          </h2>
          <p className="text-sm text-slate-600">
            Publish version changelogs, upcoming release announcements, and download links.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            New Release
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
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {form.id ? 'Edit Release' : 'Create Release'}
            </h3>
            <button type="button" onClick={() => setEditing(false)} aria-label="Close form" className="p-2 rounded-lg text-slate-500 hover:bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Linked Project</label>
              <select
                value={form.project_id}
                onChange={(e) => {
                  const p = projects.find((item) => item.id === e.target.value);
                  setForm((prev) => ({
                    ...prev,
                    project_id: e.target.value,
                    project_name: p ? p.name : prev.project_name,
                    apk_url: p?.apk_url ?? prev.apk_url,
                    website_url: p?.website_url ?? prev.website_url,
                    github_url: p?.github_url ?? prev.github_url,
                  }));
                }}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#1D6FF2] focus:outline-none"
              >
                <option value="">Custom / Standalone</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Project Name *</label>
              <input
                type="text"
                required
                value={form.project_name}
                onChange={(e) => setForm({ ...form, project_name: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Version *</label>
              <input
                type="text"
                required
                value={form.version}
                onChange={(e) => setForm({ ...form, version: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm font-mono focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Release Date *</label>
              <input
                type="date"
                required
                value={form.release_date}
                onChange={(e) => setForm({ ...form, release_date: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Release Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Type *</label>
              <select
                value={form.release_type}
                onChange={(e) =>
                  setForm({ ...form, release_type: e.target.value as 'released' | 'upcoming' })
                }
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#1D6FF2] focus:outline-none"
              >
                <option value="released">Released</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Announcement *</label>
            <textarea
              rows={3}
              required
              value={form.announcement}
              onChange={(e) => setForm({ ...form, announcement: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              What&rsquo;s New (one line per bullet)
            </label>
            <textarea
              rows={4}
              value={form.whatsNewText}
              onChange={(e) => setForm({ ...form, whatsNewText: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Launch Poster</label>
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
                {uploading ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => void handleUploadPoster(e)}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">APK Download URL</label>
              <input
                type="url"
                value={form.apk_url}
                onChange={(e) => setForm({ ...form, apk_url: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Website URL</label>
              <input
                type="url"
                value={form.website_url}
                onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">GitHub URL</label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_announcement_banner}
                onChange={(e) => setForm({ ...form, is_announcement_banner: e.target.checked })}
                className="w-4 h-4 accent-[#1D6FF2]"
              />
              Spotlight on Releases page
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                className="w-4 h-4 accent-[#1D6FF2]"
              />
              Published
            </label>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-6 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] disabled:opacity-60 text-white text-sm font-semibold"
            >
              {saving ? 'Saving...' : 'Save Release'}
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
                  <th className="py-3 px-4">Release</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {releases.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-4 text-center text-slate-500">
                      No releases published yet.
                    </td>
                  </tr>
                ) : (
                  releases.map((rel) => (
                    <tr key={rel.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">{rel.title}</td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{rel.project_name}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[#1D6FF2] whitespace-nowrap">
                        {rel.version}
                      </td>
                      <td className="py-3 px-4 text-slate-700 capitalize whitespace-nowrap">
                        {rel.release_type}
                      </td>
                      <td className="py-3 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                        {formatDisplayDate(rel.release_date)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {confirmDeleteId === rel.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleDelete(rel)}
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
                                onClick={() => openEdit(rel)}
                                aria-label={`Edit ${rel.title}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:text-[#1D6FF2] hover:border-[#1D6FF2]"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(rel.id)}
                                aria-label={`Delete ${rel.title}`}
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
