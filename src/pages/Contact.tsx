import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { profile } from '@/data/profile';
import { downloadVCard } from '@/utils/vcard';
import { useAudio } from '@/hooks/useAudio';
import { SectionNav } from '@/components/SectionNav';
import { SoundToggle } from '@/components/SoundToggle';
import { Toast } from '@/components/Toast';
import { DecryptedText } from '@/components/react-bits/DecryptedText';
import { Magnet } from '@/components/react-bits/Magnet';
import { ClickSpark } from '@/components/react-bits/ClickSpark';
import { Noise } from '@/components/react-bits/Noise';

const inquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  topic: z.enum(['Internship / Role', 'Project Collaboration', 'General Inquiry']),
  message: z.string().trim().min(10, 'Add a short note (at least 10 characters).'),
  website: z.string().max(0).optional(), // honeypot anti-spam
});

export function ContactPage() {
  const { play } = useAudio();
  const [toast, setToast] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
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
    window.setTimeout(() => setToast((p) => (p === msg ? null : p)), 2500);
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = inquirySchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      play('click');
      return;
    }

    // Ignore spam bots triggering hidden honeypot
    if (parsed.data.website) return;

    setErrors({});
    setSubmitted(true);
    play('copyChime');
    notify('Draft ready — opening mail client');

    const subject = encodeURIComponent(`[Portfolio] ${parsed.data.topic} — ${parsed.data.name}`);
    const body = encodeURIComponent(
      `From: ${parsed.data.name} (${parsed.data.email})\nTopic: ${parsed.data.topic}\n\n${parsed.data.message}`,
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div
      data-theme="contact"
      className="relative min-h-screen overflow-x-clip bg-[var(--page-bg)] text-[var(--page-ink)]"
      style={{ fontFamily: 'var(--page-font-body)' }}
    >
      <Noise opacity={0.03} />
      <SectionNav tone="light" />
      <SoundToggle tone="light" />

      <main className="relative z-[2] mx-auto max-w-[1160px] px-5 pb-24 pt-24 sm:px-8 lg:px-12 lg:pt-28">
        <header className="border-b border-[var(--page-border)] pb-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#2e5a4c]" aria-hidden="true" />
            <p
              className="text-[0.68rem] uppercase tracking-[0.16em] text-[var(--page-muted)]"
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
            {profile.availability}. Prefer zero-friction communication — call, copy email, save my
            contact card, or send a structured dispatch below.
          </p>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Left Executive Stationery Details */}
          <section aria-label="Direct contact channels" className="space-y-6 lg:col-span-5">
            {/* Phone Card (+91 6382180313) */}
            <div className="border border-[var(--page-border)] bg-[var(--page-surface)] p-6 shadow-[var(--shadow-paper-low)]">
              <p
                className="text-[0.62rem] uppercase tracking-[0.16em] text-[var(--page-subtle)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                Phone / Direct Call
              </p>
              <a
                href={profile.phoneHref}
                onClick={() => play('click')}
                className="mt-2 inline-flex min-h-[44px] items-center text-2xl font-bold tracking-[-0.02em] text-[var(--page-ink)] hover:text-[var(--page-accent)]"
                style={{ fontFamily: 'var(--page-font-display)', fontVariantNumeric: 'tabular-nums' }}
              >
                {profile.phone}
              </a>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={profile.phoneHref}
                  onClick={() => play('click')}
                  className="inline-flex min-h-[44px] items-center border border-[var(--page-ink)] bg-[var(--page-ink)] px-4 text-[0.64rem] font-medium uppercase tracking-[0.12em] text-[var(--page-surface)] sm:min-h-[40px]"
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                >
                  Call Now
                </a>
                <ClickSpark color="#1F4FD8">
                  <button
                    type="button"
                    onClick={() => void copyValue(profile.phone, 'Phone')}
                    className="inline-flex min-h-[44px] cursor-pointer items-center border border-[var(--page-border)] bg-[var(--page-bg)] px-4 text-[0.64rem] font-medium uppercase tracking-[0.12em] text-[var(--page-ink)] hover:border-[var(--page-ink)] sm:min-h-[40px]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Copy Number
                  </button>
                </ClickSpark>
              </div>
            </div>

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
              </ul>
            </div>
          </section>

          {/* Right Zero-Login Dispatch Form (Zod + Honeypot + mailto) */}
          <section
            aria-labelledby="dispatch-heading"
            className="border border-[var(--page-border)] bg-[var(--page-surface)] p-6 shadow-[var(--shadow-paper-mid)] sm:p-9 lg:col-span-7"
          >
            <div className="border-b border-[var(--page-border)] pb-4">
              <p
                className="text-[0.62rem] uppercase tracking-[0.16em] text-[var(--page-accent)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                FORM / NO LOGIN REQUIRED
              </p>
              <h2
                id="dispatch-heading"
                className="mt-1 text-2xl font-bold text-[var(--page-ink)]"
                style={{ fontFamily: 'var(--page-font-display)' }}
              >
                Send a Dispatch
              </h2>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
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
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                <label
                  htmlFor="inq-message"
                  className="block text-[0.64rem] uppercase tracking-[0.14em] text-[var(--page-muted)]"
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                >
                  Message *
                </label>
                <textarea
                  id="inq-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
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
                    className="inline-flex min-h-[46px] cursor-pointer items-center border border-[var(--page-ink)] bg-[var(--page-accent)] px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#fbfaf7] shadow-[0_3px_0_#111111] transition-transform active:translate-y-[3px] active:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#111111] focus-visible:outline-offset-2"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Prepare Dispatch →
                  </button>
                </Magnet>

                {submitted && (
                  <p
                    className="text-[0.66rem] text-[#2e5a4c]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    Validated · Ready in mail client
                  </p>
                )}
              </div>
            </form>
          </section>
        </div>
      </main>

      <Toast message={toast} />
    </div>
  );
}
