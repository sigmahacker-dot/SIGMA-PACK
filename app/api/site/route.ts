// GET /api/site — public site config (top banner). No auth: only public fields.
import { db } from '@/lib/db';
import { getSettings } from '@/lib/guard';
import { jsonError } from '@/lib/validation';

export async function GET() {
  try {
    const s = await getSettings(db());
    return Response.json({
      settings: {
        site_name: s.site_name,
        banner_on: s.banner_on,
        banner_text: s.banner_text,
        banner_end: s.banner_end,
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
