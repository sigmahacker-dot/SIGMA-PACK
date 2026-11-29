// POST /api/admin/mail-config — store the Gmail SMTP credentials used
// for verification / reset emails (admin only). GET reports whether
// mail is configured, never the secret itself.
import { db } from '@/lib/db';
import { ensureSchema2 } from '@/lib/schema2';
import { jsonError, reqString } from '@/lib/validation';
import { parseBody, requireAdmin } from '@/lib/guard';
import { getMailConfig } from '@/lib/mail';

export async function GET() {
  try {
    await requireAdmin();
    const cfg = await getMailConfig();
    return Response.json({ configured: Boolean(cfg), user: cfg?.user || '' });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await parseBody(req);
    const user = reqString(body.user, 'user', { min: 3, max: 120 });
    const pass = reqString(body.pass, 'pass', { min: 8, max: 200 }).replace(/\s+/g, '');
    const sql = db();
    await ensureSchema2(sql);
    await sql`
      INSERT INTO mail_config (id, mail_user, mail_pass) VALUES (1, ${user}, ${pass})
      ON CONFLICT (id) DO UPDATE SET mail_user = EXCLUDED.mail_user, mail_pass = EXCLUDED.mail_pass`;
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}
