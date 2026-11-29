// POST /api/auth/reset-password — set a new password with a reset code.
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { checkCode } from '@/lib/verify';
import { logAudit } from '@/lib/audit';
import { parseBody } from '@/lib/guard';
import { rateLimitDb } from '@/lib/ratelimit';
import { ApiError, jsonError, reqEmail, reqPassword, reqString, rateLimit, clientIp } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    if (!(await rateLimitDb(`reset:${clientIp(req)}`, 20, 60 * 60 * 1000))) {
      throw new ApiError(429, 'Too many attempts. Try again later.');
    }
    const body = await parseBody(req);
    const email = reqEmail(body.email);
    const code = reqString(body.code, 'code', { min: 6, max: 6 });
    const password = reqPassword(body.password, 8);
    const ok = await checkCode(email, 'reset', code);
    if (!ok) throw new ApiError(400, 'Invalid or expired code. Please check the code or request a new one.');
    const password_hash = await hashPassword(password);
    const sql = db();
    const rows = (await sql`UPDATE buyers SET password_hash = ${password_hash}, email_verified = true, session_version = session_version + 1 WHERE email = ${email} RETURNING id`) as unknown as { id: string }[];
    if (!rows.length) throw new ApiError(404, 'Account not found.');
    await logAudit('buyer', rows[0].id, 'buyer_password_reset', email);
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}
