import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { SpotlightCard } from '@/components/react-bits/SpotlightCard';
import { useAudio } from '@/hooks/useAudio';

export interface ProfileSpotlightStat {
  value: string;
  label: string;
}

export interface ProfileSpotlightCardProps {
  theme: 'dark' | 'light';
  spotlightColor?: string;
  avatarSrc: string;
  avatarAlt: string;
  name: string;
  role: string;
  tags: string[];
  stats: [ProfileSpotlightStat, ProfileSpotlightStat, ProfileSpotlightStat];
  primaryLabel: string;
  primaryTo?: string;
  onPrimaryClick?: () => void;
  secondaryLabel: string;
  secondaryHref?: string;
  onSecondaryClick?: () => void;
  secondaryIcon: 'github' | 'download';
  shareValue: string;
  shareLabel?: string;
  onNotify?: (msg: string) => void;
  className?: string;
}

/**
 * Compact React Bits <SpotlightCard /> profile showcase layout:
 * circular avatar, share button, name/role, skill pills, 3 real facts,
 * primary pill action + secondary circular icon button. Zero invented metrics.
 */
export function ProfileSpotlightCard({
  theme,
  spotlightColor,
  avatarSrc,
  avatarAlt,
  name,
  role,
  tags,
  stats,
  primaryLabel,
  primaryTo,
  onPrimaryClick,
  secondaryLabel,
  secondaryHref,
  onSecondaryClick,
  secondaryIcon,
  shareValue,
  shareLabel = 'Copy link',
  onNotify,
  className = '',
}: ProfileSpotlightCardProps) {
  const { play } = useAudio();
  const [copied, setCopied] = useState(false);

  const isDark = theme === 'dark';

  const handleShare = async () => {
    play('copyChime');
    try {
      await navigator.clipboard.writeText(shareValue);
      setCopied(true);
      onNotify?.('Copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify?.(shareValue);
    }
  };

  const pillClasses = isDark
    ? 'bg-white/[0.08] text-white/90 border border-white/[0.08]'
    : 'bg-zinc-900/[0.06] text-zinc-800 border border-zinc-900/[0.08]';

  const primaryBtnClasses = isDark
    ? 'bg-white/[0.09] hover:bg-white/[0.15] text-white border border-white/[0.12]'
    : 'bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-900';

  const circleBtnClasses = isDark
    ? 'bg-white/[0.08] hover:bg-white/[0.14] text-white/85 border border-white/[0.1]'
    : 'bg-zinc-900/[0.05] hover:bg-zinc-900/[0.1] text-zinc-800 border border-zinc-900/[0.12]';

  const subtleText = isDark ? 'text-white/55' : 'text-zinc-500';
  const inkText = isDark ? 'text-white' : 'text-zinc-900';

  const cardStyle = {
    padding: '1.65rem',
    borderRadius: '1.5rem',
    ...(isDark
      ? {
          ['--spotlight-card-surface' as string]: '#141416',
          ['--spotlight-card-border' as string]: 'rgba(255, 255, 255, 0.1)',
        }
      : {
          ['--spotlight-card-surface' as string]: '#ffffff',
          ['--spotlight-card-border' as string]: 'rgba(24, 24, 27, 0.11)',
        }),
  } as CSSProperties;

  return (
    <SpotlightCard
      theme={theme}
      spotlightColor={spotlightColor ?? (isDark ? '#ffffff' : '#18181b')}
      intensity={isDark ? 0.15 : 0.18}
      spotlightSize={240}
      softness={0.7}
      shape="circle"
      borderGlow={0.65}
      proximity={80}
      smoothing={0.3}
      grain={0}
      ambient={false}
      flare
      className={`w-full max-w-[330px] ${className}`.trim()}
      style={cardStyle}
    >
      {/* Top Row: small circular portrait + share/copy action */}
      <div className="flex items-start justify-between gap-4">
        <div
          className={`h-16 w-16 shrink-0 overflow-hidden rounded-full ring-1 ${
            isDark ? 'ring-white/15 bg-white/5' : 'ring-zinc-900/12 bg-zinc-100'
          }`}
        >
          <img
            src={avatarSrc}
            alt={avatarAlt}
            width={64}
            height={64}
            className="block h-full w-full object-cover object-top"
            draggable={false}
          />
        </div>

        <button
          type="button"
          onClick={() => void handleShare()}
          aria-label={copied ? 'Copied' : shareLabel}
          title={copied ? 'Copied' : shareLabel}
          className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isDark
              ? 'text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline-white'
              : 'text-zinc-600 hover:bg-zinc-900/8 hover:text-zinc-900 focus-visible:outline-zinc-900'
          }`}
        >
          {copied ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 15V3" />
              <path d="m7 8 5-5 5 5" />
              <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
            </svg>
          )}
        </button>
      </div>

      {/* Name & Role */}
      <div className="mt-4">
        <h3
          className={`text-[1.4rem] font-bold leading-tight tracking-[-0.025em] ${inkText}`}
          style={{ fontFamily: 'var(--page-font-display)' }}
        >
          {name}
        </h3>
        <p className={`mt-1 text-sm font-medium ${subtleText}`}>{role}</p>
      </div>

      {/* Skill / Focus Pills */}
      <div className="mt-3.5 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className={`inline-flex items-center rounded-full px-3 py-1 text-[0.7rem] font-semibold tracking-[0.01em] ${pillClasses}`}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* 3 Real Verified Facts Row */}
      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        {stats.map((stat) => (
          <div key={stat.label} className="min-w-0">
            <p
              className={`truncate text-[0.98rem] font-bold tracking-[-0.01em] ${inkText}`}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {stat.value}
            </p>
            <p className={`mt-0.5 text-[0.68rem] ${subtleText}`}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Action Row: Wide Pill CTA + Circular Secondary Icon */}
      <div className="mt-5 flex items-center gap-2.5">
        {primaryTo ? (
          <Link
            to={primaryTo}
            onClick={() => play('click')}
            className={`inline-flex h-11 flex-1 items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryBtnClasses}`}
          >
            {primaryLabel}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              play('click');
              onPrimaryClick?.();
            }}
            className={`inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryBtnClasses}`}
          >
            {primaryLabel}
          </button>
        )}

        {secondaryHref ? (
          <a
            href={secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => play('click')}
            aria-label={secondaryLabel}
            title={secondaryLabel}
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${circleBtnClasses}`}
          >
            {secondaryIcon === 'github' ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12" />
                <path d="m7 10 5 5 5-5" />
                <path d="M5 21h14" />
              </svg>
            )}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => {
              play('copyChime');
              onSecondaryClick?.();
            }}
            aria-label={secondaryLabel}
            title={secondaryLabel}
            className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${circleBtnClasses}`}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12" />
              <path d="m7 10 5 5 5-5" />
              <path d="M5 21h14" />
            </svg>
          </button>
        )}
      </div>
    </SpotlightCard>
  );
}
