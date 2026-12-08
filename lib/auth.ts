// Auth: bcrypt hashing + jose JWT in httpOnly cookies.
import { compare, hash } from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies, headers } from 'next/headers';

export const SESSION_COOKIE = 'sigma_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days (buyers)
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24; // 24 hours — admin sessions auto-expire after 24h

export type Role = 'buyer' | 'admin';
export interface SessionPayload {
  sub: string;
  role: Role;
  name: string;
  sv?: number;
}

export const TOKEN_ISSUER = 'sigma-pack-api';
export const TOKEN_AUDIENCE = 'sigma-pack-web';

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

export async function signSession(p: SessionPayload, maxAge: number = SESSION_MAX_AGE): Promise<string> {
  return new SignJWT({ role: p.role, name: p.name, sv: p.sv ?? 1 })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(TOKEN_ISSUER)
    .setAudience(TOKEN_AUDIENCE)
    .setSubject(p.sub)
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(jwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, jwtSecret(), {
      algorithms: ['HS256'],
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE,
    });
    if (payload.sub && (payload.role === 'buyer' || payload.role === 'admin')) {
      return {
        sub: String(payload.sub),
        role: payload.role as Role,
        name: String(payload.name ?? ''),
        sv: typeof payload.sv === 'number' ? payload.sv : 1,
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
  // cannot cross from the Pages origin to this API. When an Authorization
  // header is present it decides alone (no silent fallback to the cookie).
  const auth = headers().get('authorization');
  let session: SessionPayload | null = null;
  if (auth?.startsWith('Bearer ')) {
    const t = auth.slice(7).trim();
    session = t ? await verifySessionToken(t) : null;
  } else {
    const token = cookies().get(SESSION_COOKIE)?.value;
    session = token ? await verifySessionToken(token) : null;
  }
  if (!session) return null;
  // Session-version check: password changes / admin resets bump the stored
  // version, which immediately invalidates every previously issued token.
  try {
    const { db } = await import('./db');
    const { ensureSchema2 } = await import('./schema2');
    const sql = db();
    await ensureSchema2(sql).catch(() => {});
    const rows =
      session.role === 'admin'
        ? await sql`SELECT session_version FROM admins WHERE id = ${session.sub}`
        : await sql`SELECT session_version FROM buyers WHERE id = ${session.sub}`;
    if (!rows.length) return null;
    const current = (rows[0] as { session_version?: number }).session_version ?? 1;
    if ((session.sv ?? 1) !== current) return null;
  } catch {
    /* a DB hiccup must not log everyone out; the token itself is verified */
  }
  return session;
}

export function sessionCookieOptions(maxAge: number = SESSION_MAX_AGE) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}
