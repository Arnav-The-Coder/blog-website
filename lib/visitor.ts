import crypto from 'crypto';
import { headers } from 'next/headers';

/**
 * Derive a stable but privacy-preserving visitor hash from request headers.
 * Used to dedupe views and one-shot upvotes without storing PII or requiring login.
 */
export function getVisitorHash(): string {
  const h = headers();
  const ip =
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    'unknown';
  const ua = h.get('user-agent') || 'unknown';
  const salt = process.env.NEXTAUTH_SECRET || 'dev-salt';
  return crypto.createHash('sha256').update(`${ip}|${ua}|${salt}`).digest('hex');
}

export function readingMinutesFromHtml(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
