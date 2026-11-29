// /api/admin/reviews — admin: list all reviews (GET).
import { db } from '@/lib/db';
import { jsonError } from '@/lib/validation';
import { requireAdmin } from '@/lib/guard';

export async function GET() {
  try {
    await requireAdmin();
    const sql = db();
    const { ensureSchema2 } = await import('@/lib/schema2');
    await ensureSchema2(sql).catch(() => {});
    const rows = await sql`SELECT id, name, rating, text, status, created_at FROM reviews ORDER BY created_at DESC LIMIT 200`;
    return Response.json({ reviews: rows });
  } catch (err) {
    return jsonError(err);
  }
}
