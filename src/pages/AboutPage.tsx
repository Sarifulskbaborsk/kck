import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAppData } from '../context/AppDataContext';

const SERVICES = [
  {
    number: '01.',
    title: 'Android Application Development',
    description:
      'Native and offline-first Android apps built for low battery usage, crisp mobile readability, and smooth APK distribution.',
  },
  {
    number: '02.',
    title: 'Web Platforms & SaaS',
    description:
      'Responsive websites, operational dashboards, and full-stack React + PostgreSQL platforms engineered for reliability.',
  },
  {
    number: '03.',
    title: 'Mobile Game Engineering',
    description:
      'Focused strategy and arcade titles designed for responsive touch controls, clean art direction, and stable frame pacing.',
  },
  {
    number: '04.',
    title: 'AI & Automation Systems',
    description:
      'Practical document search, workflow automation, and data indexing tools that save teams time without unnecessary complexity.',
  },
  {
    number: '05.',
    title: 'Business Software',
    description:
      'Custom billing, inventory, HR attendance, and reporting software tailored around how your team actually operates.',
  },
];

const WHY_CHOOSE = [
  {
    title: 'Clean, Maintainable Architecture',
    detail:
      'We build with TypeScript, React, and PostgreSQL with clear database schemas and Row Level Security enabled from day one.',
  },
  {
    title: 'Mobile-First Craft',
    detail:
      'Every product is tested across Android phones, iPhones, tablets, and desktop monitors for crisp typography and fast touch response.',
  },
  {
    title: 'Transparent Release Cycles',
    detail:
      'Projects progress clearly from Planning through In Development, Testing, Ready for Release, and Released with public changelogs.',
  },
  {
    title: 'Direct Engineering Support',
    detail:
      'Work directly with the builders shipping your product—no bloated layers or slow handoff queues.',
  },
];

export function AboutPage() {
  const { settings, teamMembers } = useAppData();

  return (
    <>
      <SeoHead
        title="About Us"
        description="Learn about KCK GROUP—our mission, vision, software development services, and engineering team."
      />

      {/* Page Header */}
      <section className="bg-[#071120] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <p className="text-xs font-semibold tracking-widest text-blue-300 uppercase mb-3">
            About KCK GROUP
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-balance max-w-3xl mb-5">
            {settings.tagline}
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            KCK GROUP is a focused software development and technology company creating dependable
            mobile apps, web platforms, games, and business tools.
          </p>
        </div>
      </section>

      {/* About Company + Mission & Vision */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                About the Company
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-slate-600 leading-relaxed">
              <p>
                Founded to bridge thoughtful software engineering with practical everyday utility,
                KCK GROUP ships digital products designed to stay fast, secure, and straightforward
                to maintain.
              </p>
              <p>
                From our first flagship Android launch to upcoming business management and AI
                tooling, every release shares the same standard: clean interfaces, honest
                documentation, and reliable database-backed execution.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-slate-200">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-8">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#1D6FF2] mb-2">
                Our Mission
              </p>
              <h3 className="font-display text-2xl font-bold text-slate-900 mb-3">
                Build software people genuinely rely on.
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                To design and deliver fast, accessible, and well-engineered digital products that
                solve concrete operational problems for individuals, teams, and growing companies.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-8">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#1D6FF2] mb-2">
                Our Vision
              </p>
              <h3 className="font-display text-2xl font-bold text-slate-900 mb-3">
                Shape practical technology for tomorrow.
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                To become a trusted multi-product software studio recognized for disciplined
                engineering, durable design systems, and transparent product releases across mobile
                and web platforms.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#1D6FF2] mb-2">
              Capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Our Services
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {SERVICES.map((service) => (
              <div
                key={service.number}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
              >
                <div className="md:col-span-5 flex items-baseline gap-3">
                  <span className="font-mono text-sm font-semibold text-[#1D6FF2] tabular-nums">
                    {service.number}
                  </span>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {service.title}
                  </h3>
                </div>
                <p className="md:col-span-7 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#1D6FF2] mb-2">
              People
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Our Development Team
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamMembers.map((member) => {
              const initials = member.name
                .split(/\s+/)
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              return (
                <div
                  key={member.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col"
                >
                  <div className="w-12 h-12 rounded-lg bg-[#071120] text-white font-display font-bold text-sm flex items-center justify-center mb-5">
                    {initials}
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{member.name}</h3>
                  <p className="text-xs font-semibold text-[#1D6FF2] mt-0.5">{member.role}</p>
                  <p className="text-xs text-slate-500 mt-1 mb-3">{member.specialty}</p>
                  <p className="text-sm text-slate-600 leading-relaxed flex-1">{member.bio}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose KCK GROUP */}
      <section className="bg-[#071120] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-blue-300 mb-2">
              Standards
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Why Choose KCK GROUP
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {WHY_CHOOSE.map((item, index) => (
              <div
                key={item.title}
                className="rounded-xl border border-white/10 bg-[#0B1A30] p-7"
              >
                <p className="font-mono text-xs text-blue-300 tabular-nums mb-2">0{index + 1}.</p>
                <h3 className="font-display text-xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] text-white text-sm font-semibold transition-colors"
            >
              Explore Our Projects
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/25 hover:border-white/60 text-white text-sm font-semibold transition-colors"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
