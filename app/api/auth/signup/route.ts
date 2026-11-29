// POST /api/auth/signup — buyer registration.
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { issueCode } from '@/lib/verify';
import { logAudit } from '@/lib/audit';
import { parseBody } from '@/lib/guard';
import { rateLimitDb } from '@/lib/ratelimit';
import {
  ApiError,
  jsonError,
  reqString,
  reqEmail,
  reqPassword,
  optString,
  rateLimit,
  clientIp,
} from '@/lib/validation';

export async function POST(req: Request) {
  try {
    if (!(await rateLimitDb(`signup:${clientIp(req)}`, 20, 60 * 60 * 1000))) {
      throw new ApiError(429, 'Too many signups. Try again later.');
    }
    const body = await parseBody(req);
    const name = reqString(body.name, 'name', { min: 2, max: 60 });
    const email = reqEmail(body.email);
    const phone = optString(body.phone, 'phone', 20);
    const password = reqPassword(body.password, 8);

    const sql = db();
    const existing = await sql`SELECT id FROM buyers WHERE email = ${email}`;
    if (existing.length > 0) {
      throw new ApiError(409, 'This email is already registered.');
    }

    const password_hash = await hashPassword(password);
    const rows = await sql`
      INSERT INTO buyers (name, email, phone, password_hash, email_verified)
      VALUES (${name}, ${email}, ${phone === '' ? null : phone}, ${password_hash}, false)
      RETURNING id, name, email`;

    const user = rows[0] as { id: string; name: string; email: string };
    await logAudit('buyer', user.id, 'buyer_signup', email);
    const issued = await issueCode(email, 'verify');

    return Response.json(
      {
        user: { id: user.id, name: user.name, email: user.email },
        verification_required: true,
        mail_sent: issued.sent,
        ...(issued.devCode ? { devCode: issued.devCode } : {}),
      },
      { status: 201 },
    );
  } catch (err) {
    return jsonError(err);
  }
}
