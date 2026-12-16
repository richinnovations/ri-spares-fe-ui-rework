import { NextResponse, type NextRequest } from 'next/server';
import {
  MODULES,
  isPublicPath,
  moduleForPath,
  authModuleForPath,
  type ModuleKey,
} from '@/lib/auth/modules';

// A module session is valid when its presence cookie exists and its stored access-token
// `exp` (epoch ms) is still in the future. Cookies are set client-side on login; the
// backend JwtGuard remains the real enforcement on every API call.
function sessionValid(request: NextRequest, module: ModuleKey): boolean {
  const value = request.cookies.get(MODULES[module].cookie)?.value;
  if (!value) return false;
  const expMs = Number(value);
  if (!Number.isFinite(expMs)) return true; // tolerate legacy non-numeric values
  return expMs > Date.now();
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Login/register pages — if that module is already logged in, go to its dashboard.
  const authModule = authModuleForPath(pathname);
  if (authModule) {
    if (sessionValid(request, authModule)) {
      return NextResponse.redirect(new URL(MODULES[authModule].home, request.url));
    }
    return NextResponse.next();
  }

  // 2. Root — smart redirect: customer (or guest) stays; supplier/admin-only goes to their home.
  if (pathname === '/') {
    if (sessionValid(request, 'customer')) return NextResponse.next();
    if (sessionValid(request, 'supplier')) {
      return NextResponse.redirect(new URL(MODULES.supplier.home, request.url));
    }
    if (sessionValid(request, 'admin')) {
      return NextResponse.redirect(new URL(MODULES.admin.home, request.url));
    }
    return NextResponse.next();
  }

  // 3. Other always-public routes (/search, /product/*).
  if (isPublicPath(pathname)) return NextResponse.next();

  // 4. Protected area — each module checks ONLY its own session (independent → concurrent).
  const moduleKey = moduleForPath(pathname);
  if (!moduleKey) return NextResponse.next();
  if (sessionValid(request, moduleKey)) return NextResponse.next();

  const loginUrl = new URL(MODULES[moduleKey].loginPath, request.url);
  loginUrl.searchParams.set('redirect', pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    // Run on everything except API and Next internals. /auth/* IS included so we can
    // bounce already-logged-in users away from login/register pages.
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
