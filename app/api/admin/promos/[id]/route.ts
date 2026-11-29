// /api/admin/promos/[id] — admin: toggle active (PATCH) or delete (DELETE) a promo code.
import { db } from '@/lib/db';
import { jsonError } from '@/lib/validation';
import { parseBody, requireAdmin, reqUuid } from '@/lib/guard';
import { logAudit } from '@/lib/audit';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin();
    const id = reqUuid(params.id);
    const body = await parseBody(req);
    const active = body.active === true;
    const sql = db();
    await sql`UPDATE promo_codes SET active = ${active} WHERE id = ${id}`;
    await logAudit('admin', session.sub, 'promo_toggle', `promo ${id} -> ${active}`);
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin();
    const id = reqUuid(params.id);
    const sql = db();
    await sql`DELETE FROM promo_codes WHERE id = ${id}`;
    await logAudit('admin', session.sub, 'promo_deleted', `promo ${id}`);
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}
