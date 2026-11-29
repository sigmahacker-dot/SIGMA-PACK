// POST /api/auth/verify-email — confirm the signup code, activate login.
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { signSession, sessionCookieOptions, SESSION_COOKIE } from '@/lib/auth';
import { checkCode } from '@/lib/verify';
import { parseBody } from '@/lib/guard';
import { rateLimitDb } from '@/lib/ratelimit';
import { ApiError, jsonError, reqEmail, reqString, rateLimit, clientIp } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    if (!(await rateLimitDb(`verify:${clientIp(req)}`, 30, 60 * 60 * 1000))) {
      throw new ApiError(429, 'Too many attempts. Try again later.');
    }
    const body = await parseBody(req);
    const email = reqEmail(body.email);
    const code = reqString(body.code, 'code', { min: 6, max: 6 });
    const ok = await checkCode(email, 'verify', code);
    if (!ok) throw new ApiError(400, 'Invalid or expired code. Please check the code or request a new one.');
    const sql = db();
    const rows = (await sql`UPDATE buyers SET email_verified = true WHERE email = ${email} RETURNING id, name, email, session_version`) as unknown as { id: string; name: string; email: string; session_version?: number }[];
    if (!rows.length) throw new ApiError(404, 'Account not found.');
    const user = rows[0];
    const token = await signSession({ sub: user.id, role: 'buyer', name: user.name, sv: user.session_version ?? 1 });
    cookies().set(SESSION_COOKIE, token, sessionCookieOptions());
    return Response.json({ user: { id: user.id, name: user.name, email: user.email }, token });
  } catch (err) {
    return jsonError(err);
  }
}
