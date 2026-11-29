// GET /api/admin/buyers?q= — buyers with active-subscription summary.
import { db } from '@/lib/db';
import { jsonError, optString, reqString, reqPassword, bad, ApiError } from '@/lib/validation';
import { parseBody, requireAdmin } from '@/lib/guard';
import { hashPassword } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const url = new URL(req.url);
    const q = optString(url.searchParams.get('q'), 'q', 100);
    const sql = db();
    const rows = await sql`
      SELECT b.id, b.name, b.email, b.phone, b.created_at,
        (SELECT p.name FROM orders o JOIN plans p ON p.id = o.plan_id
         WHERE o.buyer_id = b.id AND o.status = 'active' AND o.expires_at > now()
         ORDER BY o.created_at DESC LIMIT 1) AS active_plan,
        (SELECT o.expires_at FROM orders o
         WHERE o.buyer_id = b.id AND o.status = 'active' AND o.expires_at > now()
         ORDER BY o.created_at DESC LIMIT 1) AS active_expires_at
      FROM buyers b
      WHERE (${q} = '' OR b.name ILIKE '%' || ${q} || '%' OR b.email ILIKE '%' || ${q} || '%')
      ORDER BY b.created_at DESC`;
    return Response.json({ buyers: rows });
  } catch (err) {
    return jsonError(err);
  }
}

/** POST /api/admin/buyers — admin creates a buyer account (email + password). */
export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    const body = await parseBody(req);
    const name = reqString(body.name, 'name', { min: 2, max: 120 });
    const email = reqString(body.email, 'email', { min: 5, max: 200 }).toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw bad('Please enter a valid email.');
    const phone = body.phone === undefined ? '' : optString(body.phone, 'phone', 30);
    const password = reqPassword(body.password, 8);

    const sql = db();
    const existing = await sql`SELECT id FROM buyers WHERE email = ${email}`;
    if (existing.length > 0) throw new ApiError(409, 'Is email se account pehle se maujood hai.');

    const password_hash = await hashPassword(password);
    const rows = await sql`INSERT INTO buyers (name, email, phone, password_hash)
      VALUES (${name}, ${email}, ${phone}, ${password_hash})
      RETURNING id, name, email, phone, created_at`;
    await logAudit('admin', session.sub, 'buyer_created', email);
    return Response.json({ buyer: rows[0] }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
