// POST /api/admin/login — admin sign-in (username OR email). Generic 401.
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { verifyPassword, signSession, sessionCookieOptions, SESSION_COOKIE, ADMIN_SESSION_MAX_AGE } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { parseBody } from '@/lib/guard';
import { rateLimitDb } from '@/lib/ratelimit';
import { ApiError, jsonError, reqString, rateLimit, clientIp } from '@/lib/validation';

const GENERIC = 'Invalid credentials.';

export async function POST(req: Request) {
  try {
    if (!(await rateLimitDb(`admin-login:${clientIp(req)}`, 10, 10 * 60 * 1000))) {
      throw new ApiError(429, 'Too many attempts. Try again later.');
    }
    const body = await parseBody(req);
    const identifier = reqString(body.identifier, 'identifier', { min: 1, max: 254 });
    if (!(await rateLimitDb(`admin-login-id:${identifier.toLowerCase()}`, 30, 10 * 60 * 1000))) {
      throw new ApiError(429, 'Too many attempts. Try again later.');
    }
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length === 0) throw new ApiError(401, GENERIC);

    const sql = db();
    const rows = await sql`
      SELECT id, username, email, password_hash, session_version FROM admins
      WHERE username = ${identifier} OR email = ${identifier.toLowerCase()}`;
    const row = rows[0] as { id: string; username: string; email: string; password_hash: string } | undefined;
    if (!row || !(await verifyPassword(password, row.password_hash))) {
      throw new ApiError(401, GENERIC);
    }

    const token = await signSession({ sub: row.id, role: 'admin', name: row.username, sv: (row as { session_version?: number }).session_version ?? 1 }, ADMIN_SESSION_MAX_AGE);
    cookies().set(SESSION_COOKIE, token, sessionCookieOptions(ADMIN_SESSION_MAX_AGE));
    await logAudit('admin', row.id, 'admin_login', row.username);

    return Response.json({ user: { id: row.id, name: row.username, email: row.email, role: 'admin' }, token });
  } catch (err) {
    return jsonError(err);
  }
}
