// /api/admin/reviews/[id] — admin: approve/unapprove (PATCH) or delete (DELETE) a review.
import { db } from '@/lib/db';
import { jsonError, bad } from '@/lib/validation';
import { parseBody, requireAdmin, reqUuid } from '@/lib/guard';
import { logAudit } from '@/lib/audit';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin();
    const id = reqUuid(params.id);
    const body = await parseBody(req);
    const status = body.status === 'approved' ? 'approved' : body.status === 'pending' ? 'pending' : null;
    if (!status) throw bad('Invalid status.');
    const sql = db();
    await sql`UPDATE reviews SET status = ${status} WHERE id = ${id}`;
    await logAudit('admin', session.sub, 'review_status', `review ${id} -> ${status}`);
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
    await sql`DELETE FROM reviews WHERE id = ${id}`;
    await logAudit('admin', session.sub, 'review_deleted', `review ${id}`);
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}
