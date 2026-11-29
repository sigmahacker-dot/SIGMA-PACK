// POST /api/analytics/event — public page-view beacon from the static site.
// Fire-and-forget: always 204 unless rate-limited. Stores path/referrer/UA only.
import { ensurePageViews } from '@/lib/analytics';
import { db } from '@/lib/db';
import { parseBody } from '@/lib/guard';
import { rateLimit, clientIp } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    if (!rateLimit(`pv:${clientIp(req)}`, 90, 60 * 1000)) {
      return new Response(null, { status: 429 });
    }
    const body = await parseBody(req).catch(() => ({}) as Record<string, unknown>);
    const path = typeof body.path === 'string' ? body.path.slice(0, 200) : '';
    if (!path.startsWith('/')) return new Response(null, { status: 204 });
    const referrer = typeof body.ref === 'string' ? body.ref.slice(0, 300) : '';
    const ua = (req.headers.get('user-agent') ?? '').slice(0, 300);

    await ensurePageViews();
    const sql = db();
    await sql`INSERT INTO page_views (path, referrer, ua) VALUES (${path}, ${referrer}, ${ua})`;
    return new Response(null, { status: 204 });
  } catch {
    // Analytics must never break the site — swallow errors.
    return new Response(null, { status: 204 });
  }
}
