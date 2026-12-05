/**
 * Middleware utility helpers — used by middleware.ts (Edge-compatible subset).
 *
 * NOTE: Do NOT import firebase-admin here — middleware runs on the Edge runtime
 * which does not support Node.js built-ins used by firebase-admin.
 * Instead, middleware calls the /api/auth/session route for validation, or
 * reads the cookie and delegates to a server action.
 */
import { NextRequest } from 'next/server';

export const SESSION_COOKIE_NAME = '__medscan_session';

/** Routes that require a valid session */
export const PROTECTED_ROUTE_PREFIXES = [
  '/admin',
  '/company',
  '/dashboard',
  '/api/companies',
  '/api/medicines',
  '/api/prices',
  '/api/batches',
  '/api/recalls',
];

/** Routes that require admin or super_admin platform role */
export const ADMIN_ROUTE_PREFIXES = ['/admin', '/api/admin'];

/** Routes accessible only without a session (redirect if already logged in) */
export const AUTH_ROUTES = ['/login', '/register'];

export function getSessionCookie(request: NextRequest): string | undefined {
  return request.cookies.get(SESSION_COOKIE_NAME)?.value;
}

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((route) => pathname.startsWith(route));
}

export function isAdminRoute(pathname: string): boolean {
  return ADMIN_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Safely resolves a public-facing URL for HTTP redirects.
 * If the incoming request URL has a wildcard bind host (0.0.0.0), this resolves
 * the redirect to the effective host header (or localhost) so browsers on Windows/Linux
 * never receive an invalid http://0.0.0.0:* redirect.
 */
export function getSafeRedirectUrl(targetPath: string, request: NextRequest): URL {
  const url = new URL(targetPath, request.url);
  if (url.hostname === '0.0.0.0') {
    const effectiveHost = request.headers.get('x-forwarded-host') || request.headers.get('host');
    if (effectiveHost && !effectiveHost.startsWith('0.0.0.0')) {
      const parts = effectiveHost.split(':');
      const h = parts[0];
      const p = parts[1];
      if (h) {
        url.hostname = h;
      } else {
        url.hostname = 'localhost';
      }
      if (p) {
        url.port = p;
      } else if (url.port === '3000' || !url.port) {
        url.port = '3000';
      }
    } else {
      url.hostname = 'localhost';
      if (!url.port) url.port = '3000';
    }
  }
  return url;
}

/**
 * CSRF guard: mutation requests (POST/PATCH/PUT/DELETE) must include the
 * custom header X-Requested-With: XMLHttpRequest.
 * Additionally, if an Origin header is provided, it must match the request host,
 * X-Forwarded-Host (behind reverse proxies), or the ALLOWED_ORIGINS whitelist.
 */
export function hasCsrfHeader(request: { method: string; headers: { get: (name: string) => string | null } }): boolean {
  const method = request.method.toUpperCase();
  if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) return true; // GET/HEAD/OPTIONS are safe

  // Bearer-authenticated API calls (e.g. mobile Flutter client) do not rely on ambient cookies
  const auth = request.headers.get('authorization');
  if (auth && auth.startsWith('Bearer ')) return true;

  // 1. Enforce custom header
  const xrw = request.headers.get('X-Requested-With');
  if (xrw !== 'XMLHttpRequest') return false;

  // 2. Validate Origin against Host / Reverse-Proxy / Allowed Whitelist if present
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  const forwardedHost = request.headers.get('x-forwarded-host');
  const effectiveHost = forwardedHost || host;

  if (origin && effectiveHost) {
    try {
      const originUrl = new URL(origin);
      const originHost = originUrl.host;

      // Check against explicit ALLOWED_ORIGINS whitelist if configured
      const allowedOriginsEnv = process.env['ALLOWED_ORIGINS'];
      if (allowedOriginsEnv) {
        const allowedOrigins = allowedOriginsEnv.split(',').map((o) => o.trim().toLowerCase());
        const isWhitelisted = allowedOrigins.some((allowed) => {
          try {
            return new URL(allowed).host === originHost;
          } catch {
            return allowed === originHost;
          }
        });
        if (isWhitelisted) return true;
      }

      // Check against effective request host
      if (originHost !== effectiveHost) return false;
    } catch {
      return false;
    }
  }

  return true;
}
