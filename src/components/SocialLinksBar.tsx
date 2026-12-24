import { Mail } from 'lucide-react';
import { sanitizeSocialUrl } from '../lib/security';
import type { SocialLinkRecord, SocialPlatform } from '../types/database';

interface SocialLinksBarProps {
  links: SocialLinkRecord[];
  tone?: 'dark' | 'light';
  showLabels?: boolean;
}

function PlatformIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'Facebook':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M13.5 21v-8.1h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
        </svg>
      );
    case 'YouTube':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z" />
        </svg>
      );
    case 'Instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.9" aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1" className="fill-current stroke-none" />
        </svg>
      );
    case 'WhatsApp':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12.04 2a9.9 9.9 0 0 0-8.48 15.05L2 22l5.12-1.5A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.04.89.9-2.96-.2-.31a8.2 8.2 0 1 1 6.82 3.7zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.17.25-.64.8-.78.97-.15.16-.29.18-.53.06a6.75 6.75 0 0 1-1.99-1.23 7.5 7.5 0 0 1-1.38-1.72c-.14-.24-.01-.38.1-.5.12-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.47-.4-.41-.55-.42h-.47c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.16 1.73 2.65 4.2 3.71.59.25 1.05.41 1.4.52.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.16-.47-.28z" />
        </svg>
      );
    case 'Email':
    default:
      return <Mail className="w-4 h-4" aria-hidden="true" />;
  }
}

export function SocialLinksBar({ links, tone = 'dark', showLabels = false }: SocialLinksBarProps) {
  const activeLinks = links
    .filter((l) => l.is_active)
    .map((l) => ({ ...l, safeUrl: sanitizeSocialUrl(l.url) }))
    .filter((l): l is SocialLinkRecord & { safeUrl: string } => Boolean(l.safeUrl));

  if (activeLinks.length === 0) return null;

  const baseClass =
    tone === 'dark'
      ? 'border border-white/15 bg-white/[0.04] text-slate-200 hover:bg-[#1D6FF2] hover:border-[#1D6FF2] hover:text-white'
      : 'border border-slate-200 bg-white text-slate-700 hover:bg-[#071120] hover:border-[#071120] hover:text-white';

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {activeLinks.map((link) => {
        const isMail = link.safeUrl.startsWith('mailto:');
        return (
          <a
            key={link.id}
            href={link.safeUrl}
            target={isMail ? undefined : '_blank'}
            rel={isMail ? undefined : 'noopener noreferrer'}
            aria-label={`KCK GROUP on ${link.label}`}
            className={`inline-flex items-center justify-center gap-2 rounded-lg transition-colors duration-150 ${
              showLabels ? 'px-3.5 py-2 text-xs font-medium min-h-[40px]' : 'w-10 h-10'
            } ${baseClass}`}
          >
            <PlatformIcon platform={link.platform} />
            {showLabels && <span className="whitespace-nowrap">{link.label}</span>}
          </a>
        );
      })}
    </div>
  );
}
