import { z } from 'zod';

/**
 * Real server-side contact dispatch endpoint for Vercel Serverless Functions
 * (Web Fetch API signature — zero browser credential exposure).
 *
 * Required server-only environment variables (NEVER prefix with VITE_):
 * - RESEND_API_KEY       Resend API key (https://resend.com)
 * - CONTACT_TO_EMAIL     Destination inbox (e.g. jagetheswaren@gmail.com)
 * - CONTACT_FROM_EMAIL   Verified Resend sender (e.g. Portfolio <noreply@yourdomain.com>)
 *
 * Without those variables, this endpoint returns HTTP 503 { code: 'NOT_CONFIGURED' }
 * honestly instead of faking successful delivery.
 */

const REQUIRED_ENV = ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL'] as const;
const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;

const contactPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  topic: z.enum(['Internship / Role', 'Project Collaboration', 'General Inquiry']),
  message: z.string().trim().min(10, 'Add a short note (at least 10 characters).').max(4000),
  website: z.string().max(0).optional(), // honeypot anti-spam trap
});

// Best-effort per-instance rate limiter (ephemeral across cold starts; pair with WAF/Upstash in prod)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n\0-\x1F\x7F]+/g, ' ').trim();
}

function getEnv(name: (typeof REQUIRED_ENV)[number]): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const val = proc?.env?.[name]?.trim();
  return val ? val : undefined;
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return true;
  }
  entry.count += 1;
  return false;
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return json({ ok: false, code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Expected application/json body.' }, 415);
  }

  const forwarded = request.headers.get('x-forwarded-for') ?? '';
  const clientIp = forwarded.split(',')[0]?.trim() || 'unknown';
  if (isRateLimited(clientIp)) {
    return json(
      { ok: false, code: 'RATE_LIMITED', message: 'Too many requests. Please wait 15 minutes or use email directly.' },
      429,
    );
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return json({ ok: false, code: 'INVALID_BODY', message: 'Could not read request payload.' }, 400);
  }

  if (rawText.length > MAX_BODY_BYTES) {
    return json({ ok: false, code: 'PAYLOAD_TOO_LARGE', message: 'Message exceeds maximum allowed size.' }, 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawText);
  } catch {
    return json({ ok: false, code: 'INVALID_JSON', message: 'Malformed JSON payload.' }, 400);
  }

  const parsed = contactPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return json(
      {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Please correct the highlighted fields.',
        errors: fieldErrors,
      },
      400,
    );
  }

  if (parsed.data.website) {
    return json({ ok: false, code: 'SPAM_REJECTED', message: 'Submission rejected by spam check.' }, 400);
  }

  const apiKey = getEnv('RESEND_API_KEY');
  const toEmail = getEnv('CONTACT_TO_EMAIL');
  const fromEmail = getEnv('CONTACT_FROM_EMAIL');
  const missingEnv = REQUIRED_ENV.filter((name) => !getEnv(name));

  if (!apiKey || !toEmail || !fromEmail) {
    return json(
      {
        ok: false,
        code: 'NOT_CONFIGURED',
        message: 'Server email delivery is not configured on this deployment.',
        requiredEnv: missingEnv,
      },
      503,
    );
  }

  const safeName = stripHeaderControls(parsed.data.name);
  const safeTopic = stripHeaderControls(parsed.data.topic);
  const safeReplyTo = stripHeaderControls(parsed.data.email);

  const plainText = [
    `Portfolio Inquiry`,
    `From: ${safeName} <${safeReplyTo}>`,
    `Topic: ${safeTopic}`,
    ``,
    parsed.data.message,
  ].join('\n');

  try {
    const upstream = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: safeReplyTo,
        subject: `[Portfolio] ${safeTopic} — ${safeName}`,
        text: plainText,
      }),
    });

    if (!upstream.ok) {
      return json(
        {
          ok: false,
          code: 'DELIVERY_FAILED',
          message: `Email provider rejected the message (HTTP ${upstream.status}). Please email directly.`,
        },
        502,
      );
    }

    const data = (await upstream.json()) as { id?: string };
    return json({
      ok: true,
      code: 'SENT',
      id: data.id ?? null,
      message: 'Your message was delivered.',
    });
  } catch {
    return json(
      {
        ok: false,
        code: 'PROVIDER_UNREACHABLE',
        message: 'Could not reach the email delivery service. Please email directly.',
      },
      502,
    );
  }
}

export function GET(): Response {
  return json({ ok: false, code: 'METHOD_NOT_ALLOWED', message: 'Use POST to submit an inquiry.' }, 405);
}
