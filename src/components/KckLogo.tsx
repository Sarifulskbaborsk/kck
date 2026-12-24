interface KckLogoProps {
  variant?: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Custom geometric KCK GROUP identity mark.
 * Interlocking angular K-bars forming a clean architectural shield/node in navy, white, and cobalt blue.
 */
export function KckLogo({
  variant = 'light',
  showWordmark = true,
  size = 'md',
}: KckLogoProps) {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 44 : 32;
  const textClass =
    size === 'sm'
      ? 'text-[15px]'
      : size === 'lg'
        ? 'text-2xl sm:text-3xl'
        : 'text-[17px]';
  const wordmarkColor = variant === 'light' ? 'text-white' : 'text-[#071120]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="9"
          fill={variant === 'light' ? '#0D1F3A' : '#071120'}
          stroke={variant === 'light' ? 'rgba(255,255,255,0.16)' : '#071120'}
          strokeWidth="1.5"
        />
        {/* Left structural stem */}
        <path d="M11 10H15.5V30H11V10Z" fill="#FFFFFF" />
        {/* Upper diagonal wing in KCK blue */}
        <path d="M17.5 19.5L26.5 10H31.5L21.5 20L17.5 19.5Z" fill="#1D6FF2" />
        {/* Lower diagonal wing */}
        <path d="M17.5 20.5L21.5 20L31.5 30H26.5L17.5 20.5Z" fill="#FFFFFF" />
        {/* Precision center node */}
        <rect x="16.5" y="18" width="4" height="4" rx="1" fill="#3B82F6" />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-[-0.03em] leading-none whitespace-nowrap shrink-0 ${textClass} ${wordmarkColor}`}
        >
          KCK <span className="text-[#3B82F6]">GROUP</span>
        </span>
      )}
    </span>
  );
}
