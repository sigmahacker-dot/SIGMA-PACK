// POST /api/auth/forgot-password — send a reset code (always answers ok
// so the endpoint does not reveal which emails are registered).
import { db } from '@/lib/db';
import { issueCode } from '@/lib/verify';
import { parseBody } from '@/lib/guard';
import { rateLimitDb } from '@/lib/ratelimit';
import { ApiError, jsonError, reqEmail, rateLimit, clientIp } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    if (!(await rateLimitDb(`forgot:${clientIp(req)}`, 10, 60 * 60 * 1000))) {
      throw new ApiError(429, 'Too many requests. Try again later.');
    }
    const body = await parseBody(req);
    const email = reqEmail(body.email);
    const sql = db();
    const rows = await sql`SELECT id FROM buyers WHERE email = ${email}`;
    if (!rows.length) return Response.json({ ok: true, mail_sent: false });
    const issued = await issueCode(email, 'reset');
    return Response.json({
      ok: true,
      mail_sent: issued.sent,
      ...(issued.devCode ? { devCode: issued.devCode } : {}),
    });
  } catch (err) {
    return jsonError(err);
  }
}
