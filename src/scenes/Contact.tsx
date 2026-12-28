import { useState } from 'react';
import { Link } from 'react-router-dom';
import { profile, type SocialLink } from '@/data/profile';
import { useAudio } from '@/hooks/useAudio';
import { useLenis } from '@/hooks/useLenis';
import { Toast } from '@/components/Toast';
import { ClickSpark } from '@/components/react-bits/ClickSpark';

const ICON_BY_ID: Record<SocialLink['id'], string> = {
  email: '/icons/gmail.svg',
  linkedin: '/icons/linkedin.svg',
  github: '/icons/github.svg',
  instagram: '/icons/instagram.svg',
  x: '/icons/x.svg',
};

// Muted background keys framing the 5 interactive hero keycaps so the chassis reads as a real keyboard
const TOP_ROW_BLANKS = ['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'DEL'];
const BOTTOM_ROW_BLANKS = ['CTRL', 'OPT', 'SPACE', 'CMD', '←', '↓', '→'];

/**
 * Scene 7 — Contact keyboard occupying the bottom third of the screen.
 * Pressing a real keycap (pointer down) depresses it with a procedural Web Audio switch click.
 * On pointer up: Email copies to clipboard + shows 'Copied' toast; other links open in new tab.
 */
export function ContactScene() {
  const { play } = useAudio();
  const lenis = useLenis();
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const scrollToTop = () => {
    play('click');
    if (lenis) lenis.scrollTo(0, { duration: 1.1 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2200);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      play('copyChime');
      showToast('Copied email');
    } catch {
      showToast(profile.email);
    }
  };

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(profile.phone);
      play('copyChime');
      showToast('Copied phone');
    } catch {
      showToast(profile.phone);
    }
  };

  const handleKeyDown = (id: string) => {
    setPressedId(id);
    play('click');
  };

  const activateSocial = (social: SocialLink) => {
    setPressedId(null);
    if (social.id === 'email') {
      void copyEmail();
      return;
    }
    if (!social.isConfigured) {
      showToast('Set X handle in src/data/profile.ts');
      return;
    }
    window.open(social.href, '_blank', 'noopener,noreferrer');
  };

  return (
    <footer
      id="scene-contact"
      aria-label="Contact keyboard"
      className="relative flex min-h-[82vh] w-full flex-col justify-between overflow-hidden bg-[#12141a] px-6 pt-20 pb-8 text-[var(--color-paper)] sm:px-12"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 25% 15%, rgba(255,255,255,0.05), transparent 52%), radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.45) 100%)',
      }}
    >
      {/* Top quiet heading & large clickable email */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center pb-12 text-center">
        <p className="font-mono-label text-[length:var(--fs-xs)] text-[var(--color-paper)]/72">
          07 · Contact
        </p>
        <p className="mt-2 max-w-md text-sm text-[var(--color-paper)]/78">
          Open to software engineering internships, AI projects, and collaborations.
        </p>
        <button
          type="button"
          onClick={() => {
            void copyEmail();
          }}
          className="font-display mt-3 inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap text-[clamp(1.22rem,4.5vw,3.85rem)] font-black leading-tight text-[var(--color-paper)] transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] focus-visible:outline-offset-4 sm:min-h-0"
          aria-label={`Copy email address ${profile.email}`}
        >
          {profile.email}
        </button>

        {/* Direct phone slot + copy + dispatch route */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <a
            href={profile.phoneHref}
            onClick={() => play('click')}
            className="font-mono-label inline-flex min-h-[44px] items-center border border-white/25 px-3.5 py-1.5 text-[0.68rem] font-semibold text-[var(--color-paper)] transition-colors hover:border-[#f7e37e] hover:text-[#f7e37e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] sm:min-h-0"
          >
            {profile.phone}
          </a>
          <ClickSpark color="#f7e37e">
            <button
              type="button"
              onClick={() => {
                void copyPhone();
              }}
              className="font-mono-label inline-flex min-h-[44px] cursor-pointer items-center border border-white/25 bg-[#1e222c] px-3 py-1.5 text-[0.64rem] font-semibold text-[var(--color-paper)] transition-colors hover:border-white/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] sm:min-h-0"
            >
              Copy Phone
            </button>
          </ClickSpark>
          <Link
            to="/contact"
            onClick={() => play('click')}
            className="font-mono-label inline-flex min-h-[44px] items-center border border-[var(--color-paper)] bg-[var(--color-paper)] px-3.5 py-1.5 text-[0.64rem] font-bold text-[#0b0b0f] transition-transform active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] sm:min-h-0"
          >
            Send a dispatch →
          </Link>
        </div>

        <p className="font-mono-label mt-4 text-[0.65rem] text-[var(--color-paper)]/65">
          Press any keycap below · Click email or phone to copy
        </p>
      </div>

      {/* Mechanical keyboard deck filling the bottom third */}
      <div className="mx-auto w-full max-w-5xl">
        <div
          className="rounded-t-xl border border-b-0 border-white/12 bg-[#1c202a] p-4 shadow-[0_-18px_48px_rgba(0,0,0,0.5)] sm:p-6"
          style={{
            backgroundImage: 'linear-gradient(180deg, #252a36 0%, #171a22 100%)',
          }}
        >
          {/* Decorative muted top function row */}
          <div aria-hidden="true" className="mb-3 hidden grid-cols-10 gap-2 sm:grid">
            {TOP_ROW_BLANKS.map((key) => (
              <div
                key={key}
                className={`flex h-9 items-center justify-center rounded-[4px] border border-white/8 font-mono text-[0.58rem] shadow-[0_3px_0_#0b0d12] ${
                  key === 'ESC'
                    ? 'bg-[#a8322a] font-semibold text-[#fbfaf7]'
                    : 'bg-[#2a2f3d] text-[#f4f1ea]/78'
                }`}
              >
                {key}
              </div>
            ))}
          </div>

          {/* Primary interactive contact row: 5 tactile keycaps */}
          <div
            role="group"
            aria-label="Contact links"
            className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4"
          >
            {profile.socials.map((social) => {
              const isDown = pressedId === social.id;
              return (
                <button
                  key={social.id}
                  type="button"
                  onPointerDown={() => handleKeyDown(social.id)}
                  onPointerUp={() => setPressedId(null)}
                  onPointerCancel={() => setPressedId(null)}
                  onPointerLeave={() => {
                    if (isDown) setPressedId(null);
                  }}
                  onClick={() => {
                    play('click');
                    activateSocial(social);
                  }}
                  aria-label={
                    social.id === 'email'
                      ? `Copy email ${profile.email}`
                      : `Open ${social.label}`
                  }
                  style={{
                    transform: isDown ? 'translateY(6px)' : 'translateY(0px)',
                    boxShadow: isDown
                      ? '0 0px 0 #0a0c10, inset 0 2px 4px rgba(0,0,0,0.22)'
                      : '0 6px 0 #0a0c10, 0 10px 18px rgba(0,0,0,0.35)',
                  }}
                  className={`group flex h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-[#0b0b0f]/40 bg-[var(--color-paper)] px-3 text-[var(--color-ink)] transition-[transform,box-shadow] duration-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] focus-visible:outline-offset-2 sm:h-28 ${
                    social.id === 'email' ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <img
                    src={ICON_BY_ID[social.id]}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 shrink-0"
                  />
                  <span className="font-mono-label text-[0.66rem] font-bold text-[var(--color-ink)]">
                    {social.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Decorative muted bottom spacebar row */}
          <div aria-hidden="true" className="mt-3 hidden grid-cols-10 gap-2 sm:grid">
            {BOTTOM_ROW_BLANKS.map((key) => (
              <div
                key={key}
                className={`flex h-9 items-center justify-center rounded-[4px] border border-white/8 bg-[#2a2f3d] font-mono text-[0.55rem] text-[#f4f1ea]/75 shadow-[0_3px_0_#0b0d12] ${
                  key === 'SPACE' ? 'col-span-4' : ''
                }`}
              >
                {key === 'SPACE' ? '' : key}
              </div>
            ))}
          </div>
        </div>

        {/* Plain accessible contact links + back-to-top + Desk Edition version */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 text-[var(--color-paper)]/72">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="font-mono-label text-[0.62rem]">
              {profile.name} · Desk Edition v3.0
            </p>
            <div className="hidden items-center gap-3 sm:flex">
              {profile.socials
                .filter((s) => s.isConfigured && s.id !== 'email')
                .map((s) => (
                  <a
                    key={`plain-${s.id}`}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono-label text-[0.6rem] underline decoration-white/30 underline-offset-4 hover:text-[var(--color-paper)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
                  >
                    {s.label}
                  </a>
                ))}
            </div>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            className="font-mono-label inline-flex min-h-[44px] cursor-pointer items-center text-[0.62rem] text-[var(--color-paper)]/82 underline decoration-white/30 underline-offset-4 hover:text-[var(--color-paper)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] sm:min-h-0"
          >
            Back to top ↑
          </button>
        </div>
      </div>

      <Toast message={toast} />
    </footer>
  );
}
