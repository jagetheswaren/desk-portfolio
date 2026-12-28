import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { profile } from '@/data/profile';
import { ASSETS } from '@/data/assets';
import { downloadVCard } from '@/utils/vcard';
import { useAudio } from '@/hooks/useAudio';
import { RouteMeta } from '@/components/RouteMeta';
import { SectionNav } from '@/components/SectionNav';
import { SoundToggle } from '@/components/SoundToggle';
import { Toast } from '@/components/Toast';
import { DecryptedText } from '@/components/react-bits/DecryptedText';
import { Magnet } from '@/components/react-bits/Magnet';
import { ClickSpark } from '@/components/react-bits/ClickSpark';
import { Noise } from '@/components/react-bits/Noise';
import { ProfileSpotlightCard } from '@/components/ProfileSpotlightCard';
import { FreeStickerLayer } from '@/components/FreeStickerLayer';
import { STICKER_CATALOG } from '@/data/stickers';

const CONTACT_PAGE_STICKERS = [
  {
    sticker: STICKER_CATALOG.noBadVibes,
    anchor: { xPct: 0.91, yPct: 0.86 },
    flyFrom: { x: 200, y: 100 },
    flyDelay: 0.14,
    width: 138,
    rotate: 6,
  },
  {
    sticker: STICKER_CATALOG.turnIdeas,
    anchor: { xPct: 0.08, yPct: 0.84 },
    flyFrom: { x: -200, y: 90 },
    flyDelay: 0.24,
    width: 142,
    rotate: -8,
  },
  {
    sticker: STICKER_CATALOG.stickerDiamond,
    anchor: { xPct: 0.075, yPct: 0.20 },
    flyFrom: { x: -180, y: -90 },
    flyDelay: 0.34,
    width: 128,
    rotate: 9,
  },
];

const inquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  topic: z.enum(['Internship / Role', 'Project Collaboration', 'General Inquiry']),
  message: z.string().trim().min(10, 'Add a short note (at least 10 characters).'),
  website: z.string().max(0).optional(), // honeypot anti-spam
});

type DeliveryState =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; message: string; refId?: string | null }
  | { kind: 'not_configured'; message: string; requiredEnv: string[]; mailtoUrl: string }
  | { kind: 'rate_limited'; message: string }
  | { kind: 'delivery_failed'; message: string; mailtoUrl: string }
  | { kind: 'error'; message: string };

interface ApiResponseBody {
  ok?: boolean;
  code?: string;
  id?: string | null;
  message?: string;
  requiredEnv?: string[];
  errors?: Record<string, string>;
}

function buildMailtoDraft(data: { name: string; email: string; topic: string; message: string }) {
  const subject = encodeURIComponent(`[Portfolio] ${data.topic} — ${data.name}`);
  const body = encodeURIComponent(
    `From: ${data.name} (${data.email})\nTopic: ${data.topic}\n\n${data.message}`,
  );
  return `mailto:${profile.email}?subject=${subject}&body=${body}`;
}

export function ContactPage() {
  const { play } = useAudio();
  const [toast, setToast] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<DeliveryState>({ kind: 'idle' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'Internship / Role' as 'Internship / Role' | 'Project Collaboration' | 'General Inquiry',
    message: '',
    website: '',
  });

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((p) => (p === msg ? null : p)), 2600);
  };

  const copyValue = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      play('copyChime');
      notify(`${label} copied`);
    } catch {
      notify(value);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (delivery.kind === 'sending') return;
    const parsed = inquirySchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      setDelivery({ kind: 'idle' });
      play('click');
      return;
    }

    if (parsed.data.website) {
      setDelivery({ kind: 'error', message: 'Submission rejected by spam check.' });
      return;
    }

    setErrors({});
    setDelivery({ kind: 'sending' });
    play('click');

    const mailtoUrl = buildMailtoDraft(parsed.data);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const contentType = res.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        // Static preview hosts return HTML SPA fallback (200) or 404/405 for /api/*
        setDelivery({
          kind: 'not_configured',
          message:
            'No live serverless mail endpoint is active on this host yet. Configure server-side email credentials or send directly with your mail app below.',
          requiredEnv: ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL'],
          mailtoUrl,
        });
        return;
      }

      const data = (await res.json()) as ApiResponseBody;

      if (res.ok && data.ok && data.code === 'SUCCESS') {
        setDelivery({
          kind: 'sent',
          message: data.message ?? 'Accepted by email provider for delivery.',
          refId: data.id ?? null,
        });
        setForm({
          name: '',
          email: '',
          topic: 'Internship / Role',
          message: '',
          website: '',
        });
        play('copyChime');
        notify('Inquiry accepted');
        return;
      }

      if (res.status === 503 || data.code === 'NOT_CONFIGURED') {
        setDelivery({
          kind: 'not_configured',
          message:
            data.message ??
            'Server email delivery is not configured yet. No message was sent.',
          requiredEnv: data.requiredEnv ?? [
            'RESEND_API_KEY',
            'CONTACT_TO_EMAIL',
            'CONTACT_FROM_EMAIL',
          ],
          mailtoUrl,
        });
        return;
      }

      if (res.status === 429 || data.code === 'RATE_LIMITED') {
        setDelivery({
          kind: 'rate_limited',
          message: data.message ?? 'Too many requests. Please wait before retrying or email directly.',
        });
        return;
      }

      if (res.status >= 500 || data.code === 'DELIVERY_FAILED') {
        setDelivery({
          kind: 'delivery_failed',
          message: data.message ?? 'Email provider rejected or failed to accept the message.',
          mailtoUrl,
        });
        return;
      }

      if (res.status === 400 && data.errors) {
        setErrors(data.errors);
      }

      setDelivery({
        kind: 'error',
        message: data.message ?? `Submission failed (HTTP ${res.status}). Please email directly.`,
      });
    } catch {
      setDelivery({
        kind: 'not_configured',
        message:
          'Could not reach /api/contact on this host. No message was sent — use your mail app directly below.',
        requiredEnv: ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL'],
        mailtoUrl,
      });
    }
  };

  return (
    <div
      data-theme="contact"
      className="relative min-h-screen overflow-x-clip bg-[var(--page-bg)] text-[var(--page-ink)]"
      style={{ fontFamily: 'var(--page-font-body)' }}
    >
      <RouteMeta
        title="Contact — Jagetheswaren K."
        description="Contact Jagetheswaren K. via direct email, vCard download, LinkedIn, GitHub, Instagram, or the validated inquiry form."
      />
      <Noise opacity={0.03} />
      <SectionNav tone="light" />
      <SoundToggle tone="light" />

      <main className="relative z-[2] mx-auto max-w-[1160px] px-5 pb-24 pt-24 sm:px-8 lg:px-12 lg:pt-28">
        <header className="grid gap-8 border-b border-[var(--page-border)] pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#2e5a4c]" aria-hidden="true" />
              <p
                className="min-h-[2.4em] text-[0.68rem] uppercase tracking-[0.16em] text-[var(--page-muted)] sm:min-h-0"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                <DecryptedText text="DISPATCH STATIONERY · DIRECT CHANNELS" />
              </p>
            </div>
            <h1
              className="mt-4 text-[clamp(2.6rem,6vw,4.8rem)] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--page-ink)]"
              style={{ fontFamily: 'var(--page-font-display)' }}
            >
              Reach Out Directly
            </h1>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[var(--page-muted)]">
              {profile.availability}. Prefer clear async communication — email directly, copy the
              address, save my contact card, or send a structured inquiry.
            </p>
          </div>

          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <ProfileSpotlightCard
              theme="dark"
              spotlightColor="#7c3aed"
              avatarSrc={ASSETS.portraits.contactEditorialAi.w640}
              avatarAlt="Editorial portrait of Jagetheswaren K. wearing an espresso blazer"
              name={profile.name}
              role="Open for internships"
              tags={['Internships', 'Collab']}
              stats={[
                { value: 'Direct', label: 'Email' },
                { value: 'Public', label: 'GitHub' },
                { value: 'Verified', label: 'LinkedIn' },
              ]}
              primaryLabel="Copy email"
              onPrimaryClick={() => void copyValue(profile.email, 'Email')}
              secondaryLabel="Download vCard (.vcf)"
              onSecondaryClick={() => {
                downloadVCard();
                notify('Saved Jagetheswaren-K.vcf');
              }}
              secondaryIcon="download"
              shareValue={profile.email}
              shareLabel="Copy email address"
              onNotify={notify}
            />
          </div>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Left Executive Stationery Details */}
          <section aria-label="Direct contact channels" className="space-y-6 lg:col-span-5">
            {/* Email Card */}
            <div className="border border-[var(--page-border)] bg-[var(--page-surface)] p-6 shadow-[var(--shadow-paper-low)]">
              <p
                className="text-[0.62rem] uppercase tracking-[0.16em] text-[var(--page-subtle)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                Email
              </p>
              <p
                className="mt-2 break-all text-xl font-bold tracking-[-0.02em] text-[var(--page-ink)] sm:text-2xl"
                style={{ fontFamily: 'var(--page-font-display)' }}
              >
                {profile.email}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`mailto:${profile.email}`}
                  onClick={() => play('click')}
                  className="inline-flex min-h-[44px] items-center border border-[var(--page-ink)] bg-[var(--page-accent)] px-4 text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-[#fbfaf7] sm:min-h-[40px]"
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                >
                  Open Mail App ↗
                </a>
                <ClickSpark color="#1F4FD8">
                  <button
                    type="button"
                    onClick={() => void copyValue(profile.email, 'Email')}
                    className="inline-flex min-h-[44px] cursor-pointer items-center border border-[var(--page-ink)] bg-[var(--page-ink)] px-4 text-[0.64rem] font-medium uppercase tracking-[0.12em] text-[var(--page-surface)] sm:min-h-[40px]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Copy Email
                  </button>
                </ClickSpark>
                <button
                  type="button"
                  onClick={() => {
                    play('copyChime');
                    downloadVCard();
                    notify('Saved Jagetheswaren-K.vcf');
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center border border-[var(--page-border)] bg-[var(--page-bg)] px-4 text-[0.64rem] font-medium uppercase tracking-[0.12em] text-[var(--page-ink)] hover:border-[var(--page-accent)] sm:min-h-[40px]"
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                >
                  Download vCard (.vcf)
                </button>
              </div>
            </div>

            {/* Configured Social Profiles */}
            <div className="border border-[var(--page-border)] bg-[var(--page-surface)] p-6">
              <p
                className="text-[0.62rem] uppercase tracking-[0.16em] text-[var(--page-subtle)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                Profiles
              </p>
              <ul className="mt-3 divide-y divide-[var(--page-border)]">
                {profile.socials
                  .filter((s) => s.id !== 'email' && s.isConfigured)
                  .map((s) => (
                    <li key={s.id}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play('click')}
                        onMouseEnter={() => play('hoverTick')}
                        className="flex min-h-[44px] items-center justify-between text-sm text-[var(--page-ink)] hover:text-[var(--page-accent)]"
                      >
                        <span className="font-medium">{s.label}</span>
                        <span
                          className="text-[0.66rem] text-[var(--page-subtle)]"
                          style={{ fontFamily: 'var(--page-font-mono)' }}
                        >
                          {s.handle} ↗
                        </span>
                      </a>
                    </li>
                  ))}
                <li>
                  <a
                    href={profile.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => play('click')}
                    onMouseEnter={() => play('hoverTick')}
                    className="flex min-h-[44px] items-center justify-between text-sm text-[var(--page-ink)] hover:text-[var(--page-accent)]"
                  >
                    <span className="font-medium">LeetCode</span>
                    <span
                      className="text-[0.66rem] text-[var(--page-subtle)]"
                      style={{ fontFamily: 'var(--page-font-mono)' }}
                    >
                      {profile.leetcodeHandle} ↗
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </section>

          {/* Right Server-Backed Inquiry Form (honest delivery state — zero fake success) */}
          <section
            aria-labelledby="dispatch-heading"
            className="border border-[var(--page-border)] bg-[var(--page-surface)] p-6 shadow-[var(--shadow-paper-mid)] sm:p-9 lg:col-span-7"
          >
            <div className="border-b border-[var(--page-border)] pb-4">
              <p
                className="text-[0.62rem] uppercase tracking-[0.16em] text-[var(--page-accent)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                SERVER ENDPOINT · /api/contact (RESEND)
              </p>
              <h2
                id="dispatch-heading"
                className="mt-1 text-2xl font-bold text-[var(--page-ink)]"
                style={{ fontFamily: 'var(--page-font-display)' }}
              >
                Send a Dispatch
              </h2>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-5">
              {/* Hidden honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inq-name"
                    className="block text-[0.64rem] uppercase tracking-[0.14em] text-[var(--page-muted)]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Name *
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    maxLength={120}
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    aria-invalid={Boolean(errors.name)}
                    className="mt-1.5 min-h-[44px] w-full border border-[var(--page-border)] bg-[var(--page-bg)] px-3.5 text-sm text-[var(--page-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)]"
                    placeholder="Your name"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-[#b23830]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inq-email"
                    className="block text-[0.64rem] uppercase tracking-[0.14em] text-[var(--page-muted)]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Email *
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    maxLength={180}
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    aria-invalid={Boolean(errors.email)}
                    className="mt-1.5 min-h-[44px] w-full border border-[var(--page-border)] bg-[var(--page-bg)] px-3.5 text-sm text-[var(--page-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)]"
                    placeholder="you@company.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#b23830]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="inq-topic"
                  className="block text-[0.64rem] uppercase tracking-[0.14em] text-[var(--page-muted)]"
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                >
                  Subject
                </label>
                <select
                  id="inq-topic"
                  value={form.topic}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      topic: e.target.value as typeof form.topic,
                    })
                  }
                  className="mt-1.5 min-h-[44px] w-full border border-[var(--page-border)] bg-[var(--page-bg)] px-3.5 text-sm text-[var(--page-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)]"
                >
                  <option value="Internship / Role">Internship / Role</option>
                  <option value="Project Collaboration">Project Collaboration</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="inq-message"
                    className="block text-[0.64rem] uppercase tracking-[0.14em] text-[var(--page-muted)]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Message *
                  </label>
                  <span
                    className="text-[0.6rem] text-[var(--page-subtle)]"
                    style={{ fontFamily: 'var(--page-font-mono)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {form.message.length} / 4000
                  </span>
                </div>
                <textarea
                  id="inq-message"
                  rows={5}
                  maxLength={4000}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  aria-invalid={Boolean(errors.message)}
                  className="mt-1.5 w-full resize-y border border-[var(--page-border)] bg-[var(--page-bg)] p-3.5 text-sm text-[var(--page-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)]"
                  placeholder="Share a quick brief about the role, project, or timeline…"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#b23830]">{errors.message}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <Magnet strength={0.2}>
                  <button
                    type="submit"
                    disabled={delivery.kind === 'sending'}
                    className="inline-flex min-h-[46px] cursor-pointer items-center border border-[var(--page-ink)] bg-[var(--page-accent)] px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#fbfaf7] shadow-[0_3px_0_#111111] transition-transform active:translate-y-[3px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#111111] focus-visible:outline-offset-2"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    {delivery.kind === 'sending' ? 'Sending…' : 'Send Inquiry →'}
                  </button>
                </Magnet>

                {delivery.kind === 'sent' && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="text-[0.68rem] font-semibold text-[#2e5a4c]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    {delivery.message}
                    {delivery.refId ? ` (ref: ${delivery.refId.slice(0, 8)})` : ''}
                  </p>
                )}
              </div>

              {delivery.kind === 'not_configured' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="border border-[#9e4f16]/45 bg-[#fff8ef] p-4 text-sm text-[#4a2608]"
                >
                  <p
                    className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#9e4f16]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Configuration Required — Message Not Sent
                  </p>
                  <p className="mt-1.5 leading-relaxed">{delivery.message}</p>
                  <p
                    className="mt-2 text-[0.64rem]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Missing server env: {delivery.requiredEnv.join(', ')}
                  </p>
                  <a
                    href={delivery.mailtoUrl}
                    className="mt-3 inline-flex min-h-[40px] items-center border border-[#9e4f16] bg-[#9e4f16] px-3.5 text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-[#fbfaf7]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Open Mail App With Draft ↗
                  </a>
                </div>
              )}

              {delivery.kind === 'rate_limited' && (
                <div
                  role="alert"
                  className="border border-[#9e4f16]/45 bg-[#fff8ef] p-4 text-sm text-[#4a2608]"
                >
                  <p className="font-semibold">Rate limit reached</p>
                  <p className="mt-1">{delivery.message}</p>
                </div>
              )}

              {delivery.kind === 'delivery_failed' && (
                <div
                  role="alert"
                  className="border border-[#b23830]/45 bg-[#fff5f5] p-4 text-sm text-[#6b1b15]"
                >
                  <p>{delivery.message}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="submit"
                      className="inline-flex min-h-[40px] cursor-pointer items-center border border-[#6b1b15] bg-[#6b1b15] px-3.5 text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-[#fbfaf7]"
                      style={{ fontFamily: 'var(--page-font-mono)' }}
                    >
                      Retry
                    </button>
                    <a
                      href={delivery.mailtoUrl}
                      className="inline-flex min-h-[40px] items-center border border-[#6b1b15] bg-transparent px-3.5 text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-[#6b1b15]"
                      style={{ fontFamily: 'var(--page-font-mono)' }}
                    >
                      Open Mail App With Draft ↗
                    </a>
                  </div>
                </div>
              )}

              {delivery.kind === 'error' && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 border border-[#b23830]/45 bg-[#fff5f5] p-4 text-sm text-[#6b1b15]"
                >
                  <span>{delivery.message}</span>
                  <button
                    type="button"
                    onClick={() => setDelivery({ kind: 'idle' })}
                    className="inline-flex min-h-[36px] cursor-pointer items-center border border-[#6b1b15] px-3 text-[0.62rem] font-semibold uppercase tracking-[0.12em]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </form>
          </section>
        </div>
      </main>

      {/* Full-page free-dragging stickers confined strictly to /contact */}
      <FreeStickerLayer scopeKey="contact" stickers={CONTACT_PAGE_STICKERS} zClassName="z-[18]" />

      <Toast message={toast} />
    </div>
  );
}
