// /api/reviews — public: list approved reviews (GET), submit a review (POST, starts as pending).
import { db } from '@/lib/db';
import { jsonError, reqString, bad } from '@/lib/validation';
import { parseBody } from '@/lib/guard';

export async function GET() {
  try {
    const sql = db();
    const { ensureSchema2 } = await import('@/lib/schema2');
    await ensureSchema2(sql).catch(() => {});
    const rows = await sql`
      SELECT id, name, rating, text, created_at FROM reviews
      WHERE status = 'approved' ORDER BY created_at DESC LIMIT 30`;
    return Response.json({ reviews: rows });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = await parseBody(req);
    const name = reqString(body.name, 'name', { max: 60 });
    const text = reqString(body.text, 'review', { max: 600 });
    let rating = Number(body.rating ?? 5);
    if (!Number.isFinite(rating)) rating = 5;
    rating = Math.min(5, Math.max(1, Math.round(rating)));
    if (text.length < 10) throw bad('Review thora detail mein likhein (kam az kam 10 characters).');
    const sql = db();
    const { ensureSchema2 } = await import('@/lib/schema2');
    await ensureSchema2(sql);
    await sql`INSERT INTO reviews (name, rating, text, status) VALUES (${name}, ${rating}, ${text}, 'pending')`;
    return Response.json({ ok: true, message: 'Shukriya! Aapka review approval ke baad website par nazar aayega.' }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
