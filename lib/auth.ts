// Auth: bcrypt hashing + jose JWT in httpOnly cookies.
import { compare, hash } from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies, headers } from 'next/headers';

export const SESSION_COOKIE = 'sigma_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type Role = 'buyer' | 'admin';
export interface SessionPayload {
  sub: string;
  role: Role;
  name: string;
}

function jwtSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters.');
  }
  return new TextEncoder().encode(s);
}

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

export async function verifyPassword(password: string, h: string): Promise<boolean> {
  return compare(password, h);
}

export async function signSession(p: SessionPayload): Promise<string> {
  return new SignJWT({ role: p.role, name: p.name })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(p.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(jwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, jwtSecret());
    if (payload.sub && (payload.role === 'buyer' || payload.role === 'admin')) {
      return {
        sub: String(payload.sub),
        role: payload.role as Role,
        name: String(payload.name ?? ''),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  // Bearer token first — the static GitHub Pages panels (login/dashboard/admin)
  // authenticate with the JWT returned by the login endpoints, since cookies
  // cannot cross from the Pages origin to this API.
  const auth = headers().get('authorization');
  if (auth?.startsWith('Bearer ')) {
    const t = auth.slice(7).trim();
    if (t) {
      const s = await verifySessionToken(t);
      if (s) return s;
    }
  }
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_MAX_AGE,
  };
}
