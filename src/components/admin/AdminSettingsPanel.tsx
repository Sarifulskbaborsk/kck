import { useState, type FormEvent } from 'react';
import { saveSiteSettings, saveSocialLink } from '../../lib/api';
import type { SiteSettingsRecord, SocialLinkRecord, SocialPlatform } from '../../types/database';

interface AdminSettingsPanelProps {
  settings: SiteSettingsRecord;
  socialLinks: SocialLinkRecord[];
  onSaved: () => Promise<void>;
}

const PLATFORMS: SocialPlatform[] = ['Facebook', 'YouTube', 'Instagram', 'WhatsApp', 'Email'];

export function AdminSettingsPanel({
  settings,
  socialLinks,
  onSaved,
}: AdminSettingsPanelProps) {
  const [companyForm, setCompanyForm] = useState({
    company_name: settings.company_name,
    tagline: settings.tagline,
    hero_headline: settings.hero_headline,
    hero_intro: settings.hero_intro,
    contact_email: settings.contact_email,
    contact_phone: settings.contact_phone,
    location: settings.location,
  });

  const [linksState, setLinksState] = useState(
    PLATFORMS.map((platform, idx) => {
      const existing = socialLinks.find((l) => l.platform === platform);
      return {
        platform,
        label: existing?.label ?? platform,
        url: existing?.url ?? '',
        is_active: existing?.is_active ?? true,
        sort_order: existing?.sort_order ?? idx + 1,
      };
    })
  );

  const [savingCompany, setSavingCompany] = useState(false);
  const [savingSocials, setSavingSocials] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSaveCompany = async (e: FormEvent) => {
    e.preventDefault();
    setSavingCompany(true);
    setFeedback(null);
    try {
      await saveSiteSettings({
        ...settings,
        ...companyForm,
      });
      await onSaved();
      setFeedback({ type: 'ok', text: 'Company branding and contact details updated.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSavingCompany(false);
    }
  };

  const handleSaveSocials = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSocials(true);
    setFeedback(null);
    try {
      for (const link of linksState) {
        if (!link.url.trim()) continue;
        await saveSocialLink(link);
      }
      await onSaved();
      setFeedback({ type: 'ok', text: 'Social media links updated.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSavingSocials(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Social Media &amp; Company Settings
        </h2>
        <p className="text-sm text-slate-600">
          Update official social links, contact email, tagline, and homepage introduction.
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

      {/* Social Media Links */}
      <form
        onSubmit={handleSaveSocials}
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
      >
        <h3 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">
          Social Media Links
        </h3>

        <div className="space-y-4">
          {linksState.map((item, idx) => (
            <div
              key={item.platform}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
            >
              <div className="md:col-span-3 flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={item.is_active}
                  onChange={(e) =>
                    setLinksState((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, is_active: e.target.checked } : row
                      )
                    )
                  }
                  aria-label={`Show ${item.platform}`}
                  className="w-4 h-4 accent-[#1D6FF2]"
                />
                <span className="text-sm font-semibold text-slate-800">{item.platform}</span>
              </div>
              <div className="md:col-span-9">
                <input
                  type="text"
                  value={item.url}
                  onChange={(e) =>
                    setLinksState((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, url: e.target.value } : row))
                    )
                  }
                  placeholder={
                    item.platform === 'Email'
                      ? 'mailto:contact@kckgroup.dev'
                      : `https://${item.platform.toLowerCase()}.com/kckgroup`
                  }
                  className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={savingSocials}
          className="min-h-[42px] px-6 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] disabled:opacity-60 text-white text-sm font-semibold"
        >
          {savingSocials ? 'Saving Links...' : 'Save Social Links'}
        </button>
      </form>

      {/* Company Settings */}
      <form
        onSubmit={handleSaveCompany}
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
      >
        <h3 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">
          Company Identity &amp; Hero Copy
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Company Name</label>
            <input
              type="text"
              value={companyForm.company_name}
              onChange={(e) => setCompanyForm({ ...companyForm, company_name: e.target.value })}
              className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tagline</label>
            <input
              type="text"
              value={companyForm.tagline}
              onChange={(e) => setCompanyForm({ ...companyForm, tagline: e.target.value })}
              className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Email</label>
            <input
              type="email"
              value={companyForm.contact_email}
              onChange={(e) => setCompanyForm({ ...companyForm, contact_email: e.target.value })}
              className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
            <input
              type="text"
              value={companyForm.contact_phone}
              onChange={(e) => setCompanyForm({ ...companyForm, contact_phone: e.target.value })}
              className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location</label>
          <input
            type="text"
            value={companyForm.location}
            onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
            className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Hero Headline</label>
          <input
            type="text"
            value={companyForm.hero_headline}
            onChange={(e) => setCompanyForm({ ...companyForm, hero_headline: e.target.value })}
            className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Hero Introduction</label>
          <textarea
            rows={3}
            value={companyForm.hero_intro}
            onChange={(e) => setCompanyForm({ ...companyForm, hero_intro: e.target.value })}
            className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-[#1D6FF2] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={savingCompany}
          className="min-h-[42px] px-6 rounded-lg bg-[#071120] hover:bg-[#1D6FF2] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
        >
          {savingCompany ? 'Saving...' : 'Save Company Settings'}
        </button>
      </form>
    </div>
  );
}
