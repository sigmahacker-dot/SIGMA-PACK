// /api/admin/promos — admin: list (GET) and create (POST) promo codes.
import { db } from '@/lib/db';
import { jsonError, bad } from '@/lib/validation';
import { parseBody, requireAdmin } from '@/lib/guard';
import { logAudit } from '@/lib/audit';

export async function GET() {
  try {
    await requireAdmin();
    const sql = db();
    const { ensureSchema2 } = await import('@/lib/schema2');
    await ensureSchema2(sql).catch(() => {});
    const rows = await sql`SELECT id, code, discount_percent, active, max_uses, used_count, created_at FROM promo_codes ORDER BY created_at DESC`;
    return Response.json({ promos: rows });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    const body = await parseBody(req);
    const code = (typeof body.code === 'string' ? body.code : '').trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,24}$/.test(code)) throw bad('Code 3-24 characters ho — sirf letters, numbers, - ya _.');
    let pct = Number(body.discount_percent);
    if (!Number.isFinite(pct)) throw bad('Discount percent dein.');
    pct = Math.min(90, Math.max(1, Math.round(pct)));
    let maxUses = Number(body.max_uses ?? 0);
    if (!Number.isFinite(maxUses) || maxUses < 0) maxUses = 0;
    maxUses = Math.floor(maxUses);
    const sql = db();
    const { ensureSchema2 } = await import('@/lib/schema2');
    await ensureSchema2(sql);
    const rows = await sql`
      INSERT INTO promo_codes (code, discount_percent, max_uses)
      VALUES (${code}, ${pct}, ${maxUses})
      ON CONFLICT (code) DO NOTHING
      RETURNING id`;
    if (!rows[0]) throw bad('Ye code pehle se maujood hai.');
    await logAudit('admin', session.sub, 'promo_created', `${code} ${pct}%`);
    return Response.json({ ok: true }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
