// Route protection: /dashboard* needs buyer OR admin session;
// /admin* needs admin session (except /admin/login, /admin/setup).
import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE } from './lib/auth';
import { jwtVerify } from 'jose';

function secret(): Uint8Array {
  return new TextEncoder().encode(process.env.JWT_SECRET ?? '');
}

async function sessionFrom(req: NextRequest): Promise<{ role: string } | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), {
      algorithms: ['HS256'],
      issuer: 'sigma-pack-api',
      audience: 'sigma-pack-web',
    });
    if (payload.role === 'admin' || payload.role === 'buyer') {
      return { role: String(payload.role) };
    }
    return null;
  } catch {
    return null;
  }
}

const ALLOWED_ORIGINS = [
  'https://sigmapack4-design.github.io',
  'https://sigmapack.gbadventure.vip',
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // CORS for the static GitHub Pages panels (login/dashboard/admin pages call
  // this API cross-origin with Bearer tokens).
  if (pathname.startsWith('/api')) {
    // CSRF guard: state-changing requests WITHOUT a Bearer token rely on
    // the cookie — those must come from our own pages or the API host.
    if (
      req.method !== 'GET' &&
      req.method !== 'OPTIONS' &&
      req.method !== 'HEAD' &&
      !req.headers.get('authorization')
    ) {
      const o = req.headers.get('origin');
      if (o && !ALLOWED_ORIGINS.includes(o) && o !== `https://${req.headers.get('host')}`) {
        return new NextResponse(null, { status: 403 });
      }
    }
    const reqOrigin = req.headers.get('origin') ?? '';
    if (ALLOWED_ORIGINS.includes(reqOrigin)) {
      const cors = {
        'Access-Control-Allow-Origin': reqOrigin,
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
        Vary: 'Origin',
      };
      if (req.method === 'OPTIONS') {
        return new NextResponse(null, { status: 204, headers: cors });
      }
      const res = NextResponse.next();
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    }
    return NextResponse.next();
  }

  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login' || pathname === '/admin/setup') {
      return NextResponse.next();
    }
    const s = await sessionFrom(req);
    if (!s || s.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith('/dashboard')) {
    const s = await sessionFrom(req);
    if (!s) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/api/:path*'],
};
