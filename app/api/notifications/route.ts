// GET /api/notifications — buyer: latest notifications + unread count.
import { ensureNotify } from '@/lib/notify';
import { db } from '@/lib/db';
import { requireBuyer } from '@/lib/guard';
import { jsonError } from '@/lib/validation';

export async function GET() {
  try {
    const session = await requireBuyer();
    await ensureNotify();
    const sql = db();
    const rows = await sql`SELECT id, title, body, read_at, created_at FROM notifications
      WHERE buyer_id = ${session.sub} ORDER BY created_at DESC LIMIT 30`;
    const unread = rows.filter((r) => !(r as { read_at: string | null }).read_at).length;
    return Response.json({ notifications: rows, unread });
  } catch (err) {
    return jsonError(err);
  }
}
