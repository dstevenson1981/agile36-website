import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
// Relative imports: some Vercel Edge middleware bundlers fail on `@/` aliases.
import { agile36Csp } from './app/lib/csp-header';
import {
  areProPracticeExamsEnabled,
  getPublicProPracticeRedirect,
  isProPracticeExamPath,
} from './app/lib/pro-practice-exams-enabled';
import { parentCourseForLocationPath } from './app/lib/location-training-pages';
import { RTE_PRIVATE_COOKIE, RTE_PRIVATE_COOKIE_VALUE } from './app/lib/rte-public-weekend';

// Paths that don't need auth (skip Supabase session refresh to avoid refresh_token errors)
const PUBLIC_PATHS = ['/combo-courses', '/courses', '/contact', '/corporate', '/about', '/'];

const CLASS_EXAM_SKIP = new Set([
  'about',
  'academy',
  'account',
  'admin',
  'api',
  'blog',
  'class-exam',
  'collaborate',
  'combo-courses',
  'contact',
  'corporate',
  'courses',
  'login',
  'privacy-policy',
  'private',
  'refund-policy',
  'safe-certifications',
  'skills',
  'test',
  'testimonials',
]);

/** Existing App Router pages — leave them in place; middleware only serves new table paths. */
const STATIC_CLASS_PAGES = new Set([
  'leading-safe-pro-class',
  'scrum-master-pro-class',
  'lpm-pro-class',
  'apm-pro-class',
  'apm-pro-temp',
  'advanced-scrum-master-pro-class',
  'rte-pro-class',
  'ssm-ai-pro-class',
]);

type ClassExamCache = { at: number; byPath: Map<string, string> };
let classExamCache: ClassExamCache | null = null;
const CLASS_EXAM_CACHE_MS = 15_000;

async function lookupClassExamToken(pathname: string): Promise<string | null> {
  const path = pathname.replace(/\/$/, '') || '/';
  if (path === '/' || path.slice(1).includes('/')) return null;
  const slug = path.slice(1);
  if (!slug || CLASS_EXAM_SKIP.has(slug) || STATIC_CLASS_PAGES.has(slug)) return null;

  const now = Date.now();
  if (!classExamCache || now - classExamCache.at > CLASS_EXAM_CACHE_MS) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return null;
    try {
      const res = await fetch(
        `${url}/rest/v1/pro_practice_exam_links?is_active=eq.true&select=path,expires_at`,
        {
          headers: { apikey: key, Authorization: `Bearer ${key}` },
          cache: 'no-store',
        },
      );
      if (res.ok) {
        const rows = (await res.json()) as { path: string; expires_at?: string | null }[];
        const live = rows.filter(
          (row) => !row.expires_at || Date.parse(row.expires_at) > Date.now(),
        );
        classExamCache = {
          at: now,
          byPath: new Map(
            live.map((row) => [row.path, row.path.replace(/^\//, '')]),
          ),
        };
      }
    } catch {
      // Fall through to stale cache if present.
    }
  }

  return classExamCache?.byPath.get(path) ?? null;
}

const STATIC_FILE = /\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|json|woff2?|ttf|eot|map)$/i;

function applyCspAndHreflang(request: NextRequest, response: NextResponse) {
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith('/api/') || pathname.startsWith('/_next/')) return;

  const lastSegment = pathname.split('/').pop() ?? '';
  if (STATIC_FILE.test(lastSegment)) return;

  response.headers.set(
    'Content-Security-Policy',
    agile36Csp(process.env.NODE_ENV !== 'production'),
  );

  const canonical = `${request.nextUrl.origin}${pathname}${request.nextUrl.search}`;
  const hreflang =
    `<${canonical}>; rel="alternate"; hreflang="x-default", ` +
    `<${canonical}>; rel="alternate"; hreflang="en", ` +
    `<${canonical}>; rel="alternate"; hreflang="en-US"`;
  const existing = response.headers.get('Link');
  response.headers.set('Link', existing ? `${existing}, ${hreflang}` : hreflang);
}

export async function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-agile36-path', request.nextUrl.pathname + request.nextUrl.search);

  const pathname = request.nextUrl.pathname;

  if (pathname === '/class-exam' || pathname.startsWith('/class-exam/')) {
    requestHeaders.set('x-agile36-class-exam', '1');
  }

  const classExamToken = await lookupClassExamToken(pathname);
  if (classExamToken) {
    requestHeaders.set('x-agile36-class-exam', '1');
    const rewriteRes = NextResponse.rewrite(
      new URL(`/class-exam/${classExamToken}`, request.url),
      { request: { headers: requestHeaders } },
    );
    applyCspAndHreflang(request, rewriteRes);
    return rewriteRes;
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });

  if (pathname === '/private/rte' || pathname.startsWith('/private/rte/')) {
    response.cookies.set(RTE_PRIVATE_COOKIE, RTE_PRIVATE_COOKIE_VALUE, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  // Pruned city geo landings → parent course (covers unknown city slugs too).
  const locationParent = parentCourseForLocationPath(pathname);
  if (locationParent) {
    const redirectRes = NextResponse.redirect(
      new URL(locationParent, request.url),
      301
    );
    applyCspAndHreflang(request, redirectRes);
    return redirectRes;
  }

  // Public site never serves Pro banks — send shortcuts to free /test or course pages.
  const publicProDest = getPublicProPracticeRedirect(pathname);
  if (publicProDest) {
    const redirectRes = NextResponse.redirect(new URL(publicProDest, request.url), 308);
    applyCspAndHreflang(request, redirectRes);
    return redirectRes;
  }

  if (!areProPracticeExamsEnabled() && isProPracticeExamPath(pathname)) {
    const notFound = new NextResponse(null, { status: 404, statusText: 'Not Found' });
    applyCspAndHreflang(request, notFound);
    return notFound;
  }

  if (PUBLIC_PATHS.some((p) => p === pathname || (p !== '/' && pathname.startsWith(p)))) {
    applyCspAndHreflang(request, response);
    return response;
  }

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) {
      applyCspAndHreflang(request, response);
      return response;
    }

    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    await supabase.auth.getUser();
  } catch {
    // Don't block requests if Supabase auth fails
  }

  applyCspAndHreflang(request, response);
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
