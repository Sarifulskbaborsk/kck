import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SocialLinksBar } from '../components/SocialLinksBar';
import { useAppData } from '../context/AppDataContext';
import { submitContactMessage } from '../lib/api';
import { validateContactForm, type ContactFormInput } from '../lib/security';

const EMPTY_FORM: ContactFormInput = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

export function ContactPage() {
  const { settings, socialLinks, isConfigured } = useAppData();
  const [form, setForm] = useState<ContactFormInput>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitted(false);

    const errors = validateContactForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await submitContactMessage(form);
      setSubmitted(true);
      setForm(EMPTY_FORM);
      setFieldErrors({});
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send your message right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Us"
        description="Get in touch with KCK GROUP for software development inquiries, mobile app support, or project partnerships."
      />

      <section className="bg-[#071120] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
          <p className="text-xs font-semibold tracking-widest text-blue-300 uppercase mb-3">
            Contact Us
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Start a Conversation
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Questions about our releases, APK downloads, or a custom software build? Send a message
            directly to our team.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mb-3">
                Direct Contact
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Messages submitted here are saved securely to our Supabase database and reviewed in
                the KCK GROUP Admin Dashboard.
              </p>
            </div>

            <div className="space-y-4 border-t border-b border-slate-200 py-6 text-sm">
              <div className="flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-[#1D6FF2] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">Email</p>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="font-medium text-slate-900 hover:text-[#1D6FF2] break-all"
                  >
                    {settings.contact_email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-[#1D6FF2] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">Phone</p>
                  <p className="font-medium text-slate-900 tabular-nums">
                    {settings.contact_phone}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#1D6FF2] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">Location</p>
                  <p className="font-medium text-slate-900">{settings.location}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Connect on Social Media
              </h3>
              <SocialLinksBar links={socialLinks} tone="light" showLabels />
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-9">
              {!isConfigured && (
                <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
                  To save contact submissions to your database, set{' '}
                  <code className="font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</code> in your
                  environment variables and run <code className="font-mono text-xs">supabase/schema.sql</code>.
                </div>
              )}

              {submitted && (
                <div className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-4 flex items-start gap-3 text-sm text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Message sent successfully.</p>
                    <p className="text-emerald-800 mt-0.5">
                      Thank you for reaching out to KCK GROUP. Our team will review your inquiry
                      shortly.
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {submitError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-semibold text-slate-800 mb-1.5"
                    >
                      Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#1D6FF2] focus:outline-none"
                    />
                    {fieldErrors.name && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-semibold text-slate-800 mb-1.5"
                    >
                      Email <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#1D6FF2] focus:outline-none"
                    />
                    {fieldErrors.email && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-sm font-semibold text-slate-800 mb-1.5"
                    >
                      Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#1D6FF2] focus:outline-none"
                    />
                    {fieldErrors.phone && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-sm font-semibold text-slate-800 mb-1.5"
                    >
                      Subject <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Project inquiry, support, feedback"
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#1D6FF2] focus:outline-none"
                    />
                    {fieldErrors.subject && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.subject}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Message <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={6}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your project or question..."
                    className="w-full p-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#1D6FF2] focus:outline-none resize-y"
                  />
                  {fieldErrors.message && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-7 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
