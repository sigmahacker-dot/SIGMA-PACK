// GET /api/push/config — public VAPID key for the subscribe flow.
import { getVapid } from '@/lib/notify';
import { jsonError } from '@/lib/validation';

export async function GET() {
  try {
    const { pub } = await getVapid();
    return Response.json({ publicKey: pub });
  } catch (err) {
    return jsonError(err);
  }
}
