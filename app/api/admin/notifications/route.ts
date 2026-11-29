// POST /api/admin/notifications — admin broadcast: in-app to all buyers + web push.
import { notifyAllBuyers, pushToBuyer } from '@/lib/notify';
import { logAudit } from '@/lib/audit';
import { parseBody, requireAdmin } from '@/lib/guard';
import { jsonError, reqString } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    const body = await parseBody(req);
    const title = reqString(body.title, 'title', { min: 2, max: 120 });
    const text = reqString(body.body, 'body', { min: 2, max: 500 });
    const url = typeof body.url === 'string' && body.url.startsWith('https://') ? body.url : undefined;

    const inapp = await notifyAllBuyers(title, text);
    const push = await pushToBuyer(null, { title, body: text, url });
    await logAudit('admin', session.sub, 'notification_broadcast', `${title} (in-app ${inapp}, push ${push})`);
    return Response.json({ ok: true, inapp_recipients: inapp, push_sent: push });
  } catch (err) {
    return jsonError(err);
  }
}
