import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { pagePolicy } from './lib/csp';
const unsafe = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
/** API protection before any route code runs:
 * - no CORS: preflights are refused and no Access-Control-Allow-* headers are ever sent,
 * - state-changing requests must come from this site (the cron endpoint uses a bearer secret). */
function guardApi(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (request.method === 'OPTIONS') return new NextResponse(null, { status: 405, headers: { Allow: 'GET, POST, DELETE', Vary: 'Origin' } });
  if (unsafe.has(request.method) && !pathname.startsWith('/api/cron/')) {
    const origin = request.headers.get('origin');
    const site = request.nextUrl.origin;
    const fetchSite = request.headers.get('sec-fetch-site');
    // Browsers always send Origin with these methods. Anything without it is not our site.
    if (origin !== site || (fetchSite && fetchSite !== 'same-origin'))
      return NextResponse.json({ error: 'INVALID_ORIGIN' }, { status: 403, headers: { 'Cache-Control': 'no-store', Vary: 'Origin' } });
  }
  const response = NextResponse.next();
  response.headers.set('Vary', 'Origin');
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith('/api/')) return guardApi(request);
  // Next.js reads the policy from the request and puts the nonce on its own scripts.
  const nonce = btoa(crypto.randomUUID());
  const policy = pagePolicy(nonce, process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NODE_ENV !== 'production');
  const forward = () => {
    const headers = new Headers(request.headers);
    headers.set('x-nonce', nonce);
    headers.set('Content-Security-Policy', policy);
    return headers;
  };
  const secured = (response: NextResponse) => {
    response.headers.set('Content-Security-Policy', policy);
    return response;
  };
  if (pathname === '/de' || pathname === '/en') {
    const locale = pathname.slice(1);
    const headers = forward();
    headers.set('x-slotdove-locale', locale);
    const localized = secured(NextResponse.next({ request: { headers } }));
    localized.cookies.set('slotdove-locale', locale, {
      path: '/',
      sameSite: 'lax',
      maxAge: 31536000,
    });
    localized.headers.set('Cache-Control', 'private, no-store');
    return localized;
  }

  let response = secured(NextResponse.next({ request: { headers: forward() } }));
  // Public pages need no session. Only these areas ask the auth server.
  const isAdminArea = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const isPrivate = isAdminArea || pathname.startsWith('/dashboard') || pathname === '/onboarding' || pathname.startsWith('/account');
  if (!isPrivate && pathname !== '/admin/login') return response;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = secured(NextResponse.next({ request: { headers: forward() } }));
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Signed-out visitors never see protected screens, not even briefly.
  // (Each page and API route still checks permissions itself.)
  if (isPrivate && !user) {
    const target = request.nextUrl.clone();
    target.pathname = isAdminArea ? '/admin/login' : '/login';
    target.search = '';
    const redirect = NextResponse.redirect(target);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    redirect.headers.set('Cache-Control', 'private, no-store');
    return redirect;
  }
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
export const config = {
  // Every page and API route; static files and the image optimizer need no policy.
  matcher: ['/((?!_next/static|_next/image|.*\\.(?:ico|png|jpg|jpeg|webp|svg|gif|txt|xml|webmanifest|woff2?)$).*)'],
};
