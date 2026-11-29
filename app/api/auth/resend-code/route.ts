// POST /api/auth/resend-code — re-issue a verify or reset code.
import { db } from '@/lib/db';
import { issueCode } from '@/lib/verify';
import { parseBody } from '@/lib/guard';
import { rateLimitDb } from '@/lib/ratelimit';
import { ApiError, jsonError, reqEmail, rateLimit, clientIp } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    if (!(await rateLimitDb(`resend:${clientIp(req)}`, 10, 60 * 60 * 1000))) {
      throw new ApiError(429, 'Too many requests. Try again later.');
    }
    const body = await parseBody(req);
    const email = reqEmail(body.email);
    const purpose = body.purpose === 'reset' ? 'reset' : 'verify';
    const sql = db();
    const rows = (await sql`SELECT email_verified FROM buyers WHERE email = ${email}`) as unknown as { email_verified: boolean }[];
    if (!rows.length) return Response.json({ ok: true, mail_sent: false });
    if (purpose === 'verify' && rows[0].email_verified) {
      return Response.json({ ok: true, mail_sent: false, already_verified: true });
    }
    const issued = await issueCode(email, purpose);
    return Response.json({
      ok: true,
      mail_sent: issued.sent,
      ...(issued.devCode ? { devCode: issued.devCode } : {}),
    });
  } catch (err) {
    return jsonError(err);
  }
}
