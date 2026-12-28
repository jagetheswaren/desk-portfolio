import { profile } from '@/data/profile';

export interface PvcCardFallbackProps {
  flipped: boolean;
  qrDataUrl: string;
  compact?: boolean;
}

const VERIFIED_SLOTS = [
  { id: 'linkedin', icon: '/icons/linkedin.svg' },
  { id: 'github', icon: '/icons/github.svg' },
  { id: 'instagram', icon: '/icons/instagram.svg' },
] as const;

/**
 * Shared accessible HTML bare matte PVC ID card fallback.
 * Rendered on mobile (< 768px) and whenever WebGL is unavailable or throws an error on desktop.
 */
export function PvcCardFallback({ flipped, qrDataUrl, compact = false }: PvcCardFallbackProps) {
  const widthClass = compact ? 'w-[206px]' : 'w-[236px]';
  const slotClass = compact ? 'h-[12px] w-[48px]' : 'h-[14px] w-[54px]';

  return (
    <div
      className={`relative mx-auto aspect-[54/86] ${widthClass} overflow-hidden rounded-[12px] border border-[#2a2e38] bg-[#111217] text-[#f4f1ea] shadow-[0_20px_42px_rgba(6,10,24,0.5)]`}
    >
      {/* Genuine punched lanyard slot appearance */}
      <div
        aria-hidden="true"
        className={`absolute left-1/2 top-[3.6%] -translate-x-1/2 rounded-full border border-white/25 bg-[#1f4fd8] ${slotClass}`}
      />
      {!flipped ? (
        <div className={`relative flex h-full flex-col justify-between ${compact ? 'p-4 pt-8' : 'p-4 pt-9'}`}>
          <div className="relative mx-auto w-[78%] overflow-hidden rounded-md border-2 border-[#f4f1ea]/90">
            <img
              src="/images/id-portrait-clean.webp"
              alt="Jagetheswaren K. portrait"
              width={720}
              height={900}
              className="block aspect-[4/5] w-full object-cover object-top grayscale contrast-105"
            />
          </div>
          <div className="text-center">
            <p className={`font-display font-black leading-tight text-[#f4f1ea] ${compact ? 'text-base' : 'text-lg'}`}>
              {profile.name}
            </p>
            <div className="mx-auto my-1.5 h-[2px] w-20 bg-[#1f4fd8]" />
            <p className="font-mono-label text-[0.6rem] text-[#f4f1ea]/82">{profile.role}</p>
          </div>
        </div>
      ) : (
        <div className={`flex h-full flex-col items-center justify-between ${compact ? 'p-4 pt-9' : 'p-4 pt-10'}`}>
          <div className="w-[74%] rounded-md bg-[#f4f1ea] p-2">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR code linking to GitHub contact hub"
                className="block aspect-square w-full"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center text-[0.58rem] font-mono text-[#0b0b0f]">
                Loading QR…
              </div>
            )}
          </div>
          <div className="w-full text-center">
            <p className={`font-display font-bold text-[#f4f1ea] ${compact ? 'text-sm' : 'text-base'}`}>
              Scan to connect
            </p>
            <div className="mx-auto my-2 h-[2px] w-24 bg-[#1f4fd8]" />
            <div className="flex items-center justify-center gap-2.5">
              {VERIFIED_SLOTS.map((slot) => {
                const social = profile.socials.find((s) => s.id === slot.id);
                if (!social || !social.isConfigured) return null;
                return (
                  <a
                    key={slot.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className={`flex items-center justify-center rounded-md border border-white/45 hover:bg-white/10 ${compact ? 'h-[36px] w-[36px]' : 'h-[44px] w-[44px]'}`}
                  >
                    <img src={slot.icon} alt="" className="h-4 w-4 brightness-0 invert" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
