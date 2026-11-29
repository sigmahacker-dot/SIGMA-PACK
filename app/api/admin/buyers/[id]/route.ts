// /api/admin/buyers/[id] — admin: edit (PATCH) or delete (DELETE) a buyer.
// Orders and tool credentials reference buyers with ON DELETE CASCADE,
// so deleting a buyer removes their orders and assigned credentials too.
import { db } from '@/lib/db';
import { logAudit } from '@/lib/audit';
import { parseBody, requireAdmin, reqUuid } from '@/lib/guard';
import { jsonError, ApiError, optString, bad } from '@/lib/validation';

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin();
    const id = reqUuid(params.id);
    const sql = db();
    const rows = await sql`SELECT id, email FROM buyers WHERE id = ${id}`;
    if (rows.length === 0) throw new ApiError(404, 'Buyer not found.');
    await sql`DELETE FROM buyers WHERE id = ${id}`;
    await logAudit('admin', session.sub, 'buyer_deleted', (rows[0] as { email: string }).email);
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}

/** PATCH /api/admin/buyers/[id] — admin edits name / email / phone. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireAdmin();
    const buyerId = reqUuid(params.id);
    const body = await parseBody(req);

    const updates: { col: string; val: string }[] = [];
    if (body.name !== undefined) updates.push({ col: 'name', val: optString(body.name, 'name', 120) });
    if (body.phone !== undefined) updates.push({ col: 'phone', val: optString(body.phone, 'phone', 30) });
    if (body.email !== undefined) {
      const email = optString(body.email, 'email', 200).toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw bad('Please enter a valid email.');
      updates.push({ col: 'email', val: email });
    }
    if (updates.length === 0) throw bad('Nothing to update.');

    const sql = db();
    const existing = await sql`SELECT id FROM buyers WHERE id = ${buyerId}`;
    if (existing.length === 0) throw new ApiError(404, 'Not found.');
    const emailUpdate = updates.find((u) => u.col === 'email');
    if (emailUpdate) {
      const clash = await sql`SELECT id FROM buyers WHERE email = ${emailUpdate.val} AND id <> ${buyerId}`;
      if (clash.length > 0) throw new ApiError(409, 'Is email se doosra account maujood hai.');
    }

    const setClause = updates.map((u, i) => `${u.col} = $${i + 2}`).join(', ');
    const rows = await sql.query(
      `UPDATE buyers SET ${setClause} WHERE id = $1 RETURNING id, name, email, phone, created_at`,
      [buyerId, ...updates.map((u) => u.val)],
    );
    await logAudit('admin', session.sub, 'buyer_updated', `${buyerId}: ${updates.map((u) => u.col).join(',')}`);
    return Response.json({ buyer: rows[0] });
  } catch (err) {
    return jsonError(err);
  }
}
