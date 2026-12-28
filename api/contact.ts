import { z } from 'zod';

/**
 * Real server-side contact dispatch endpoint for Vercel Serverless Functions
 * (Web Fetch API signature — zero browser credential exposure).
 *
 * Required server-only environment variables (NEVER prefix with VITE_):
 * - RESEND_API_KEY       Resend API key (https://resend.com)
 * - CONTACT_TO_EMAIL     Destination inbox
 * - CONTACT_FROM_EMAIL   Verified Resend sender address
 *
 * Response codes:
 * - SUCCESS              Provider (Resend) accepted the message (does not guarantee inbox placement)
 * - VALIDATION_ERROR     Client payload failed strict server-side Zod validation
 * - RATE_LIMITED         Instance-local IP quota exceeded (pair with Vercel Firewall WAF in prod)
 * - NOT_CONFIGURED       Required server env vars are missing — nothing sent
 * - DELIVERY_FAILED      Resend rejected, timed out, returned no id, or was unreachable
 * - METHOD_NOT_ALLOWED   Non-POST HTTP method
 * - UNSUPPORTED_MEDIA_TYPE / PAYLOAD_TOO_LARGE / INVALID_JSON / INVALID_BODY / FORBIDDEN_ORIGIN
 */

export type ContactResponseCode =
  | 'SUCCESS'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'NOT_CONFIGURED'
  | 'DELIVERY_FAILED'
  | 'METHOD_NOT_ALLOWED'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'PAYLOAD_TOO_LARGE'
  | 'INVALID_JSON'
  | 'INVALID_BODY'
  | 'FORBIDDEN_ORIGIN';

export interface ContactApiResponse {
  ok: boolean;
  code: ContactResponseCode;
  message: string;
  id?: string | null;
  requiredEnv?: readonly string[];
  errors?: Record<string, string>;
}

const REQUIRED_ENV = ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL'] as const;
const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const RATE_MAX_BUCKETS = 1000;
const UPSTREAM_TIMEOUT_MS = 8000;

const contactPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120, 'Name must be 120 characters or fewer.'),
  email: z.string().trim().email('Please enter a valid email address.').max(180, 'Email must be 180 characters or fewer.'),
  topic: z.enum(['Internship / Role', 'Project Collaboration', 'General Inquiry']),
  message: z
    .string()
    .trim()
    .min(10, 'Add a short note (at least 10 characters).')
    .max(4000, 'Message must be 4000 characters or fewer.'),
  website: z.string().max(0).optional(), // honeypot anti-spam trap
});

// Best-effort per-instance rate limiter (ephemeral across cold starts / horizontal scale;
// pair with Vercel Firewall WAF rate limiting in production).
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function json(body: ContactApiResponse, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(extraHeaders ?? {}),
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

function pruneExpiredBuckets(now: number) {
  for (const [key, entry] of rateBuckets) {
    if (entry.resetAt <= now) rateBuckets.delete(key);
  }
  if (rateBuckets.size > RATE_MAX_BUCKETS) {
    const excess = rateBuckets.size - RATE_MAX_BUCKETS;
    let removed = 0;
    for (const key of rateBuckets.keys()) {
      rateBuckets.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

function checkRateLimit(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  if (rateBuckets.size >= RATE_MAX_BUCKETS) pruneExpiredBuckets(now);

  const entry = rateBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { limited: false, retryAfterSec: 0 };
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return { limited: true, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  entry.count += 1;
  return { limited: false, retryAfterSec: 0 };
}

function isOriginAllowed(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // allow server-to-server / CLI checks without Origin header
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!isOriginAllowed(request)) {
    return json({ ok: false, code: 'FORBIDDEN_ORIGIN', message: 'Cross-origin submissions are not permitted.' }, 403);
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return json({ ok: false, code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Expected application/json body.' }, 415);
  }

  const forwarded = request.headers.get('x-forwarded-for') ?? '';
  const realIp = request.headers.get('x-real-ip') ?? '';
  const clientIp = forwarded.split(',')[0]?.trim() || realIp.trim() || 'unknown';
  const rate = checkRateLimit(clientIp);
  if (rate.limited) {
    return json(
      {
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Too many requests from this network. Please wait before retrying or email directly.',
      },
      429,
      { 'Retry-After': String(rate.retryAfterSec) },
    );
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return json({ ok: false, code: 'INVALID_BODY', message: 'Could not read request payload.' }, 400);
  }

  const byteLength = new TextEncoder().encode(rawText).byteLength;
  if (byteLength > MAX_BODY_BYTES) {
    return json({ ok: false, code: 'PAYLOAD_TOO_LARGE', message: 'Message exceeds maximum allowed size (16 KB).' }, 413);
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
    return json({ ok: false, code: 'VALIDATION_ERROR', message: 'Submission rejected by spam check.' }, 400);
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
  const safeTo = stripHeaderControls(toEmail);
  const safeFrom = stripHeaderControls(fromEmail);
  const safeMessage = parsed.data.message.replace(/\0/g, '').trim();

  const submittedAt = new Date().toISOString();
  const plainText = [
    'Portfolio Inquiry',
    `From: ${safeName} <${safeReplyTo}>`,
    `Topic: ${safeTopic}`,
    `Submitted: ${submittedAt}`,
    '',
    safeMessage,
  ].join('\n');

  try {
    const upstream = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: safeFrom,
        to: [safeTo],
        reply_to: safeReplyTo,
        subject: `[Portfolio] ${safeTopic} — ${safeName}`,
        text: plainText,
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });

    if (!upstream.ok) {
      // Never forward upstream response body (may leak provider/account details)
      return json(
        {
          ok: false,
          code: 'DELIVERY_FAILED',
          message: `Email provider rejected the message (HTTP ${upstream.status}). Please email directly.`,
        },
        502,
      );
    }

    let data: { id?: unknown } = {};
    try {
      data = (await upstream.json()) as { id?: unknown };
    } catch {
      return json(
        {
          ok: false,
          code: 'DELIVERY_FAILED',
          message: 'Email provider returned an unreadable confirmation. Please email directly.',
        },
        502,
      );
    }

    if (typeof data.id !== 'string' || !data.id.trim()) {
      return json(
        {
          ok: false,
          code: 'DELIVERY_FAILED',
          message: 'Email provider did not confirm message acceptance. Please email directly.',
        },
        502,
      );
    }

    return json({
      ok: true,
      code: 'SUCCESS',
      id: data.id,
      message: 'Accepted by email provider for delivery.',
    });
  } catch {
    return json(
      {
        ok: false,
        code: 'DELIVERY_FAILED',
        message: 'Email delivery service timed out or could not be reached. Please email directly.',
      },
      502,
    );
  }
}

function methodNotAllowed(): Response {
  return json(
    { ok: false, code: 'METHOD_NOT_ALLOWED', message: 'Use POST to submit an inquiry.' },
    405,
    { Allow: 'POST' },
  );
}

export const GET = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
export const OPTIONS = methodNotAllowed;
