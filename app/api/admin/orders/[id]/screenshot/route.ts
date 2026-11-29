// GET /api/admin/orders/[id]/screenshot — admin: fetch a buyer's payment screenshot.
import { db } from '@/lib/db';
import { jsonError, ApiError } from '@/lib/validation';
import { requireAdmin, reqUuid } from '@/lib/guard';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    await requireAdmin();
    const id = reqUuid(params.id);
    const sql = db();
    const { ensureSchema2 } = await import('@/lib/schema2');
    await ensureSchema2(sql).catch(() => {});
    const rows = await sql`SELECT payment_screenshot FROM orders WHERE id = ${id}`;
    const img = (rows[0] as { payment_screenshot?: string } | undefined)?.payment_screenshot ?? '';
    if (!img) throw new ApiError(404, 'No screenshot uploaded for this order.');
    return Response.json({ image: img });
  } catch (err) {
    return jsonError(err);
  }
}
