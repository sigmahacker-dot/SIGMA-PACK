// POST /api/orders/[id]/screenshot — buyer uploads their payment screenshot
// (base64 data URL, max ~2.6 MB image) for the admin to verify.
import { db } from '@/lib/db';
import { jsonError, ApiError, bad } from '@/lib/validation';
import { parseBody, requireBuyer, reqUuid } from '@/lib/guard';
import { logAudit } from '@/lib/audit';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireBuyer();
    const orderId = reqUuid(params.id);
    const body = await parseBody(req);
    const image = typeof body.image === 'string' ? body.image : '';
    if (!/^data:image\/(png|jpe?g|webp);base64,/.test(image)) {
      throw bad('Please upload a valid image (PNG, JPG or WebP).');
    }
    if (image.length > 3_600_000) {
      throw bad('Image is too large. Please upload a screenshot under 2.5 MB.');
    }
    const sql = db();
    const { ensureSchema2 } = await import('@/lib/schema2');
    await ensureSchema2(sql);
    const rows = await sql`
      UPDATE orders SET payment_screenshot = ${image}
      WHERE id = ${orderId} AND buyer_id = ${session.sub}
      RETURNING id`;
    if (!rows[0]) throw new ApiError(404, 'Not found.');
    await logAudit('buyer', session.sub, 'payment_screenshot', `order ${orderId}`);
    return Response.json({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}
