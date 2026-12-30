if (typeof window !== 'undefined') {
  throw new Error('This module can only be executed on the server.');
}
import { Resend } from 'resend';

const DEFAULT_NOTIFICATION_BCC = ['barbodalvandkouhi2007@gmail.com'];

function getResendApiKey(): string | undefined {
  return process.env.RESEND_API_KEY;
}

export function getResendClient(): Resend | null {
  const apiKey = getResendApiKey();
  if (!apiKey) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[Resend] RESEND_API_KEY environment variable is not set.');
    }
    return null;
  }
  return new Resend(apiKey);
}

export function getEmailFromAddress(): string {
  return process.env.EMAIL_FROM || 'Barbod Barber <onboarding@resend.dev>';
}

export function getEmailReplyToAddress(): string | undefined {
  return process.env.EMAIL_REPLY_TO || undefined;
}

/**
 * Returns BCC copy recipients for all outgoing transactional emails.
 * Defaults to barbodalvandkouhi2007@gmail.com and can be extended or overridden
 * via comma-separated EMAIL_BCC env variable.
 */
export function getEmailBccAddresses(excludeTo?: string): string[] {
  const envBcc = process.env.EMAIL_BCC?.trim();
  const rawList = envBcc
    ? envBcc
        .split(',')
        .map((email) => email.trim())
        .filter(Boolean)
    : DEFAULT_NOTIFICATION_BCC;

  const normalizedTo = excludeTo?.trim().toLowerCase();
  const seen = new Set<string>();
  const result: string[] = [];

  for (const addr of rawList) {
    const lower = addr.toLowerCase();
    if (lower === normalizedTo || seen.has(lower)) continue;
    seen.add(lower);
    result.push(addr);
  }

  return result;
}
