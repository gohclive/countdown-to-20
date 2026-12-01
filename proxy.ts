import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, isValidSession } from './app/scrapbook/session';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/scrapbook/unlock')) return NextResponse.next();

  const session = request.cookies.get(SESSION_COOKIE);
  if (!isValidSession(session?.value)) {
    return NextResponse.redirect(new URL('/scrapbook/unlock', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/scrapbook', '/scrapbook/:path*'],
};
