// POST /api/notifications/read — buyer: mark all own notifications read.
import { ensureNotify } from '@/lib/notify';
import { db } from '@/lib/db';
import { requireBuyer } from '@/lib/guard';
import { jsonError } from '@/lib/validation';

export async function POST() {
  try {
    const session = await requireBuyer();
    await ensureNotify();
    const sql = db();
    await sql`UPDATE notifications SET read_at = now()
      WHERE buyer_id = ${session.sub} AND read_at IS NULL`;
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}
