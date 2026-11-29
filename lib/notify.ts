// Notifications: in-app (per-buyer rows) + Web Push (VAPID keys stored in DB).
// Tables are created lazily on first use, like the analytics tables.
import webpush from 'web-push';
import { db } from './db';

let ensured: Promise<void> | null = null;

export function ensureNotify(): Promise<void> {
  if (!ensured) {
    const sql = db();
    ensured = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS notifications (
        id BIGSERIAL PRIMARY KEY,
        buyer_id UUID NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        read_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`CREATE INDEX IF NOT EXISTS notifications_buyer_idx ON notifications (buyer_id, created_at DESC)`;
      await sql`CREATE TABLE IF NOT EXISTS push_subscriptions (
        id BIGSERIAL PRIMARY KEY,
        buyer_id UUID,
        endpoint TEXT NOT NULL UNIQUE,
        p256dh TEXT NOT NULL,
        auth TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`CREATE TABLE IF NOT EXISTS push_config (
        id INT PRIMARY KEY,
        vapid_public TEXT NOT NULL,
        vapid_private TEXT NOT NULL
      )`;
    })().catch((e) => {
      ensured = null;
      throw e;
    });
  }
  return ensured;
}

interface Vapid {
  pub: string;
  priv: string;
}

let vapidCache: Vapid | null = null;

export async function getVapid(): Promise<Vapid> {
  if (vapidCache) return vapidCache;
  await ensureNotify();
  const sql = db();
  const rows = await sql`SELECT vapid_public, vapid_private FROM push_config WHERE id = 1`;
  const r = rows[0] as { vapid_public: string; vapid_private: string } | undefined;
  if (r) {
    vapidCache = { pub: r.vapid_public, priv: r.vapid_private };
    return vapidCache;
  }
  const keys = webpush.generateVAPIDKeys();
  await sql`INSERT INTO push_config (id, vapid_public, vapid_private)
    VALUES (1, ${keys.publicKey}, ${keys.privateKey})
    ON CONFLICT (id) DO NOTHING`;
  const again = await sql`SELECT vapid_public, vapid_private FROM push_config WHERE id = 1`;
  const rr = again[0] as { vapid_public: string; vapid_private: string };
  vapidCache = { pub: rr.vapid_public, priv: rr.vapid_private };
  return vapidCache;
}

/** In-app notification for one buyer. Never throws. */
export async function notifyBuyer(buyerId: string, title: string, body: string): Promise<void> {
  try {
    await ensureNotify();
    const sql = db();
    await sql`INSERT INTO notifications (buyer_id, title, body) VALUES (${buyerId}, ${title}, ${body})`;
  } catch {
    /* notifications must never break the main flow */
  }
}

/** In-app broadcast to every buyer (fan-out rows). Returns recipient count. Never throws. */
export async function notifyAllBuyers(title: string, body: string): Promise<number> {
  try {
    await ensureNotify();
    const sql = db();
    const rows = await sql`INSERT INTO notifications (buyer_id, title, body)
      SELECT id, ${title}, ${body} FROM buyers RETURNING id`;
    return rows.length;
  } catch {
    return 0;
  }
}

/** Web Push to one buyer (or everyone when buyerId is null). Returns sent count. Never throws. */
export async function pushToBuyer(
  buyerId: string | null,
  payload: { title: string; body: string; url?: string },
): Promise<number> {
  try {
    await ensureNotify();
    const { pub, priv } = await getVapid();
    webpush.setVapidDetails('mailto:sigmapack4@gmail.com', pub, priv);
    const sql = db();
    const subs = buyerId
      ? await sql`SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE buyer_id = ${buyerId}`
      : await sql`SELECT endpoint, p256dh, auth FROM push_subscriptions`;
    let sent = 0;
    for (const s of subs as { endpoint: string; p256dh: string; auth: string }[]) {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(payload),
        );
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) {
          await sql`DELETE FROM push_subscriptions WHERE endpoint = ${s.endpoint}`.catch(() => {});
        }
      }
    }
    return sent;
  } catch {
    return 0;
  }
}
