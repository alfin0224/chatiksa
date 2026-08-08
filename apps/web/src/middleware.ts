import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED = ['/inbox'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const needsAuth = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!needsAuth) return NextResponse.next();

  const apiUrl = process.env.API_URL ?? 'http://localhost:3001';
  const cookie = req.headers.get('cookie') ?? '';

  try {
    const me = await fetch(`${apiUrl}/auth/me`, {
      headers: { cookie },
      cache: 'no-store',
    });
    if (me.ok) return NextResponse.next();
  } catch {
    // fall through to login
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = '/login';
  loginUrl.searchParams.set('next', pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/inbox/:path*'],
};
