import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from 'src/lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const sessionToken = request.cookies.get('session')?.value;
  const user = sessionToken ? await verifyToken(sessionToken) : null;

  const isAdminPath = pathname.startsWith('/admin');
  const isUserPath = pathname.startsWith('/user');
  const isLoginPath = pathname === '/login';

  if (!user) {
    if (isAdminPath || isUserPath) {
      const loginUrl = new URL('/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  } else {
    if (isLoginPath) {
      const dashboardPath = user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard';
      return NextResponse.redirect(new URL(dashboardPath, request.url));
    }

    if (isAdminPath && user.role !== 'admin') {
      return NextResponse.redirect(new URL('/user/dashboard', request.url));
    }

    if (isUserPath && user.role !== 'user') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/user/:path*', '/login'],
};
