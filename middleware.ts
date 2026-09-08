import { NextResponse, type NextRequest } from 'next/server';
import { verifyAdminSessionEdge } from '@/lib/admin/auth';

/**
 * Next.js Edge Middleware for Server-Side Route Protection and Security Headers
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Protect Admin Page Routes (/admin/* except /admin/login)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const isAuthed = await verifyAdminSessionEdge(request);
    if (!isAuthed) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Protect Admin API Endpoints (/api/admin/* except /api/admin/auth)
  if (pathname.startsWith('/api/admin') && pathname !== '/api/admin/auth') {
    const isAuthed = await verifyAdminSessionEdge(request);
    if (!isAuthed) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin authentication required.' },
        { status: 401 }
      );
    }
  }

  // Pass request to next handler with standard security headers injected
  const response = NextResponse.next();

  // Add baseline security headers if not already added by next.config
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
