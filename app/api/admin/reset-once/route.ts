// ONE-TIME admin password reset — token-guarded (SHA-256 of the token only).
// This route is deleted immediately after its single use.
import { createHash } from 'crypto';
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

const TOKEN_SHA256 = '9484872953e3cd8e761a30234f89a677e9b23da02649c9148140ef4a24ffd32b';
const NEW_PASSWORD = 'Awaaz@786';

export async function POST(req: Request) {
  const token = req.headers.get('x-reset-token') ?? '';
  const given = createHash('sha256').update(token).digest('hex');
  if (given !== TOKEN_SHA256) {
    return Response.json({ ok: false }, { status: 404 });
  }
  const sql = db();
  const rows = await sql`SELECT id, username FROM admins LIMIT 1`;
  const admin = rows[0] as { id: string; username: string } | undefined;
  if (!admin) return Response.json({ ok: false, error: 'no admin found' }, { status: 404 });
  const password_hash = await hashPassword(NEW_PASSWORD);
  await sql`UPDATE admins SET password_hash = ${password_hash} WHERE id = ${admin.id}`;
  return Response.json({ ok: true, username: admin.username });
}
