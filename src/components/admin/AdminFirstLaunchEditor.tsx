import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Upload } from 'lucide-react';
import { SafeImage } from '../SafeImage';
import { saveSiteSettings, uploadMediaFile } from '../../lib/api';
import type { ProjectRecord, SiteSettingsRecord } from '../../types/database';

interface AdminFirstLaunchEditorProps {
  settings: SiteSettingsRecord;
  projects: ProjectRecord[];
  onSaved: () => Promise<void>;
}

export function AdminFirstLaunchEditor({
  settings,
  projects,
  onSaved,
}: AdminFirstLaunchEditorProps) {
  const [form, setForm] = useState({
    first_launch_subtitle: settings.first_launch_subtitle,
    first_launch_title: settings.first_launch_title,
    first_launch_description: settings.first_launch_description,
    first_launch_version: settings.first_launch_version,
    first_launch_date: settings.first_launch_date,
    first_launch_project_slug: settings.first_launch_project_slug ?? '',
    first_launch_poster_url: settings.first_launch_poster_url ?? '',
    first_launch_download_url: settings.first_launch_download_url ?? '',
    highlightsText: (settings.first_launch_highlights ?? []).join('\n'),
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleUploadPoster = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const url = await uploadMediaFile(file, 'launch-poster');
      setForm((prev) => ({ ...prev, first_launch_poster_url: url }));
      setFeedback({ type: 'ok', text: 'New launch poster uploaded. Click Save Changes to publish.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await saveSiteSettings({
        ...settings,
        first_launch_subtitle: form.first_launch_subtitle,
        first_launch_title: form.first_launch_title,
        first_launch_description: form.first_launch_description,
        first_launch_version: form.first_launch_version,
        first_launch_date: form.first_launch_date,
        first_launch_project_slug: form.first_launch_project_slug || null,
        first_launch_poster_url: form.first_launch_poster_url || null,
        first_launch_download_url: form.first_launch_download_url || null,
        first_launch_highlights: form.highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      });
      await onSaved();
      setFeedback({ type: 'ok', text: 'First Project Launch section updated.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          First Project Launch Poster
        </h2>
        <p className="text-sm text-slate-600">
          Upload a new launch poster or update details displayed on the Homepage and First Release page.
        </p>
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

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        <div className="lg:col-span-4 space-y-4">
          <div className="aspect-[3/4] rounded-xl overflow-hidden border border-slate-200 bg-[#071120]">
            <SafeImage
              src={form.first_launch_poster_url}
              alt="First launch poster preview"
              fallbackLabel={form.first_launch_title}
              className="w-full h-full object-cover"
            />
          </div>
          <label className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-lg bg-[#071120] hover:bg-[#1D6FF2] text-white text-xs font-semibold cursor-pointer transition-colors">
            <Upload className="w-4 h-4" aria-hidden="true" />
            {uploading ? 'Uploading Poster...' : 'Upload New Launch Poster'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => void handleUploadPoster(e)}
            />
          </label>
          <input
            type="url"
            value={form.first_launch_poster_url}
            onChange={(e) => setForm({ ...form, first_launch_poster_url: e.target.value })}
            placeholder="Or paste poster image URL"
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
          />
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Section Heading</label>
              <input
                type="text"
                value={form.first_launch_subtitle}
                onChange={(e) => setForm({ ...form, first_launch_subtitle: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Project Title *</label>
              <input
                type="text"
                required
                value={form.first_launch_title}
                onChange={(e) => setForm({ ...form, first_launch_title: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Version</label>
              <input
                type="text"
                value={form.first_launch_version}
                onChange={(e) => setForm({ ...form, first_launch_version: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm font-mono focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Release Date</label>
              <input
                type="date"
                value={form.first_launch_date}
                onChange={(e) => setForm({ ...form, first_launch_date: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description *</label>
            <textarea
              rows={4}
              required
              value={form.first_launch_description}
              onChange={(e) => setForm({ ...form, first_launch_description: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Download APK Link</label>
              <input
                type="url"
                value={form.first_launch_download_url}
                onChange={(e) => setForm({ ...form, first_launch_download_url: e.target.value })}
                placeholder="https://..."
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#1D6FF2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Linked Project Page</label>
              <select
                value={form.first_launch_project_slug}
                onChange={(e) => setForm({ ...form, first_launch_project_slug: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#1D6FF2] focus:outline-none"
              >
                <option value="">Select project...</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Key Highlights (one per line)
            </label>
            <textarea
              rows={4}
              value={form.highlightsText}
              onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] px-6 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
