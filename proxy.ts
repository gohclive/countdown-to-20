import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';

function isValidSession(token: string | undefined): boolean {
  const secret = process.env.COOKIE_SECRET;
  if (!secret || !token) return false;
  const expected = createHmac('sha256', secret).update('scrapbook').digest('hex');
  try {
    return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/scrapbook/unlock')) return NextResponse.next();

  const session = request.cookies.get('scrapbook_session');
  if (!isValidSession(session?.value)) {
    return NextResponse.redirect(new URL('/scrapbook/unlock', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/scrapbook', '/scrapbook/:path*'],
};
