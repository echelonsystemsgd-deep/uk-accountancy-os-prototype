import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySessionToken } from './lib/auth';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protected sovereign OS routes
  const protectedRoutes = [
    '/dashboard',
    '/banking',
    '/sales',
    '/expenses',
    '/ledger',
    '/properties',
    '/reporting',
    '/tax',
    '/simulator',
    '/dla',
  ];

  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtected) {
    const sessionCookie = request.cookies.get('mw_session');
    const verification = verifySessionToken(sessionCookie?.value);

    // If no valid tamper-proof token, reject immediately and redirect to login
    if (!verification.isValid) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/banking/:path*',
    '/sales/:path*',
    '/expenses/:path*',
    '/ledger/:path*',
    '/properties/:path*',
    '/reporting/:path*',
    '/tax/:path*',
    '/simulator/:path*',
    '/dla/:path*',
  ],
};
