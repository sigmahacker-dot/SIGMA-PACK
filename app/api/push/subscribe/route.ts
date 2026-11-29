// POST /api/push/subscribe — buyer: save this browser's push subscription.
import { ensureNotify } from '@/lib/notify';
import { db } from '@/lib/db';
import { parseBody, requireBuyer } from '@/lib/guard';
import { jsonError, bad } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const session = await requireBuyer();
    const body = await parseBody(req);
    const endpoint = typeof body.endpoint === 'string' ? body.endpoint : '';
    const keys = (body.keys ?? {}) as Record<string, unknown>;
    const p256dh = typeof keys.p256dh === 'string' ? keys.p256dh : '';
    const auth = typeof keys.auth === 'string' ? keys.auth : '';
    if (!endpoint.startsWith('https://') || !p256dh || !auth) {
      throw bad('Invalid push subscription.');
    }
    await ensureNotify();
    const sql = db();
    await sql`INSERT INTO push_subscriptions (buyer_id, endpoint, p256dh, auth)
      VALUES (${session.sub}, ${endpoint.slice(0, 1000)}, ${p256dh}, ${auth})
      ON CONFLICT (endpoint) DO UPDATE SET buyer_id = EXCLUDED.buyer_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth`;
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}
