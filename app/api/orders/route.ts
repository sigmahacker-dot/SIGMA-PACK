// /api/orders — buyer: create order (POST) and list own orders (GET).
import { db } from '@/lib/db';
import { jsonError, bad, reqString, ApiError } from '@/lib/validation';
import { rateLimitDb } from '@/lib/ratelimit';
import { getSettings, parseBody, requireBuyer, reqUuid } from '@/lib/guard';
import { logAudit } from '@/lib/audit';

function paymentBlock(s: {
  jazzcash_number: string;
  easypaisa_number: string;
  whatsapp_number: string;
  sadapay_name: string;
  sadapay_number: string;
}) {
  return {
    jazzcash_number: s.jazzcash_number,
    easypaisa_number: s.easypaisa_number,
    whatsapp_number: s.whatsapp_number,
    sadapay_name: s.sadapay_name,
    sadapay_number: s.sadapay_number,
  };
}

function whatsappLink(whatsapp_number: string, plan_name: string, price_pkr: number, orderId: string): string {
  const digits = whatsapp_number.replace(/\D/g, '');
  const text = `Assalam-o-Alaikum! I chose the ${plan_name} plan (Rs ${price_pkr}). Order ID: ${orderId}. I am sending my payment screenshot.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export async function POST(req: Request) {
  try {
    const session = await requireBuyer();
    if (!(await rateLimitDb(`order-create:${session.sub}`, 10, 60 * 60 * 1000))) {
      throw new ApiError(429, 'Too many orders. Please wait before placing another.');
    }
    const body = await parseBody(req);
    const planId = reqUuid(reqString(body.plan_id, 'plan_id'), 'plan_id');

    const sql = db();
    const { ensureSchema2 } = await import('@/lib/schema2');
    await ensureSchema2(sql);
    const planRows = await sql`SELECT id, name, months, price_pkr FROM plans WHERE id = ${planId} AND active = true`;
    const plan = planRows[0] as { id: string; name: string; months: number; price_pkr: number } | undefined;
    if (!plan) throw bad('Selected plan is not available.');

    // Optional promo code — validated server-side, discount applied to the stored price.
    let promoCode = '';
    let discount = 0;
    const rawPromo = typeof body.promo_code === 'string' ? body.promo_code.trim().toUpperCase() : '';
    if (rawPromo) {
      const promoRows = await sql`
        SELECT code, discount_percent, max_uses, used_count FROM promo_codes
        WHERE code = ${rawPromo} AND active = true`;
      const promo = promoRows[0] as { code: string; discount_percent: number; max_uses: number; used_count: number } | undefined;
      if (!promo) throw bad('Promo code is not valid.');
      if (promo.max_uses > 0 && promo.used_count >= promo.max_uses) throw bad('Promo code has reached its usage limit.');
      promoCode = promo.code;
      discount = Math.floor((plan.price_pkr * Math.min(Math.max(promo.discount_percent, 1), 90)) / 100);
      await sql`UPDATE promo_codes SET used_count = used_count + 1 WHERE code = ${promo.code}`;
    }
    const finalPrice = plan.price_pkr - discount;

    const orderRows = await sql`
      INSERT INTO orders (buyer_id, plan_id, months, price_pkr, status, promo_code, discount_pkr)
      VALUES (${session.sub}, ${plan.id}, ${plan.months}, ${finalPrice}, 'pending', ${promoCode}, ${discount})
      RETURNING id`;
    const orderId = (orderRows[0] as { id: string }).id;

    const s = await getSettings(sql);
    await logAudit('buyer', session.sub, 'order_created', `order ${orderId} plan ${plan.name}${promoCode ? ` promo ${promoCode}` : ''}`);

    return Response.json(
      {
        order: {
          id: orderId,
          plan_name: plan.name,
          months: plan.months,
          price_pkr: finalPrice,
          list_price_pkr: plan.price_pkr,
          discount_pkr: discount,
          promo_code: promoCode,
          status: 'pending',
        },
        payment: {
          ...paymentBlock(s),
          whatsapp_link: whatsappLink(s.whatsapp_number, plan.name, finalPrice, orderId),
        },
      },
      { status: 201 },
    );
  } catch (err) {
    return jsonError(err);
  }
}

export async function GET() {
  try {
    const session = await requireBuyer();
    const sql = db();
    const rows = await sql`
      SELECT o.id, p.name AS plan_name, o.months, o.price_pkr, o.status, o.created_at, o.expires_at,
             o.promo_code, o.discount_pkr
      FROM orders o JOIN plans p ON p.id = o.plan_id
      WHERE o.buyer_id = ${session.sub}
      ORDER BY o.created_at DESC`;
    return Response.json({ orders: rows });
  } catch (err) {
    return jsonError(err);
  }
}
