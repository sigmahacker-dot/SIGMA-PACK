// GET /api/admin/analytics — admin: page-view totals, top pages, recent views.
import { ensurePageViews } from '@/lib/analytics';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/guard';
import { jsonError } from '@/lib/validation';

export async function GET() {
  try {
    await requireAdmin();
    await ensurePageViews();
    const sql = db();

    const totals = await sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE created_at >= date_trunc('day', now()))::int AS today,
        COUNT(*) FILTER (WHERE created_at >= now() - INTERVAL '30 minutes')::int AS last_30min,
        COUNT(*) FILTER (WHERE created_at >= now() - INTERVAL '7 days')::int AS last_7days
      FROM page_views`;
    const top = await sql`
      SELECT path, COUNT(*)::int AS views FROM page_views
      GROUP BY path ORDER BY views DESC LIMIT 10`;
    const recent = await sql`
      SELECT path, referrer, created_at FROM page_views
      ORDER BY created_at DESC LIMIT 20`;

    const t = totals[0] as { total: number; today: number; last_30min: number; last_7days: number };
    return Response.json({
      total: t.total,
      today: t.today,
      last_30min: t.last_30min,
      last_7days: t.last_7days,
      top_pages: top,
      recent,
    });
  } catch (err) {
    return jsonError(err);
  }
}
