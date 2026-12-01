import { createHmac, timingSafeEqual } from 'crypto';

export const SESSION_COOKIE = 'scrapbook_session';

export function sessionToken(secret: string): string {
  return createHmac('sha256', secret).update('scrapbook').digest('hex');
}

export function isValidSession(token: string | undefined): boolean {
  const secret = process.env.COOKIE_SECRET;
  if (!secret || !token) return false;
  const expected = Buffer.from(sessionToken(secret));
  const actual = Buffer.from(token);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
