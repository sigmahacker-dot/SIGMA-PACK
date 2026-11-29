// Schema v2 — lazy, idempotent upgrades for the one-time Lifetime model:
// SadaPay + Telegram settings, order promo/screenshot columns, promo_codes
// and reviews tables, and the single Rs 1,000 Lifetime plan.
// Runs once per process (cached promise); safe to call from any route.
import type { NeonQueryFunction } from '@neondatabase/serverless';

type Sql = NeonQueryFunction<false, false>;

let done: Promise<void> | null = null;

export function ensureSchema2(sql: Sql): Promise<void> {
  if (!done) {
    done = (async () => {
      await sql`ALTER TABLE settings ADD COLUMN IF NOT EXISTS sadapay_name TEXT NOT NULL DEFAULT 'Yawar Abbas'`;
      await sql`ALTER TABLE settings ADD COLUMN IF NOT EXISTS sadapay_number TEXT NOT NULL DEFAULT '03555052009'`;
      await sql`ALTER TABLE settings ADD COLUMN IF NOT EXISTS telegram_link TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE settings ADD COLUMN IF NOT EXISTS banner_on TEXT NOT NULL DEFAULT 'true'`;
      await sql`ALTER TABLE settings ADD COLUMN IF NOT EXISTS banner_text TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE settings ADD COLUMN IF NOT EXISTS banner_end TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS promo_code TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_pkr INTEGER NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_screenshot TEXT NOT NULL DEFAULT ''`;
      await sql`CREATE TABLE IF NOT EXISTS promo_codes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code TEXT NOT NULL UNIQUE,
        discount_percent INTEGER NOT NULL,
        active BOOLEAN NOT NULL DEFAULT true,
        max_uses INTEGER NOT NULL DEFAULT 0,
        used_count INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`ALTER TABLE buyers ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT true`;
      await sql`CREATE TABLE IF NOT EXISTS email_codes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT NOT NULL,
        purpose TEXT NOT NULL,
        code_hash TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`ALTER TABLE buyers ADD COLUMN IF NOT EXISTS session_version INTEGER NOT NULL DEFAULT 1`;
      await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS session_version INTEGER NOT NULL DEFAULT 1`;
      await sql`CREATE TABLE IF NOT EXISTS rate_hits (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        key TEXT NOT NULL,
        ts TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`CREATE INDEX IF NOT EXISTS rate_hits_key_ts ON rate_hits (key, ts)`;
      await sql`CREATE TABLE IF NOT EXISTS mail_config (
        id INTEGER PRIMARY KEY,
        mail_user TEXT NOT NULL DEFAULT '',
        mail_pass TEXT NOT NULL DEFAULT ''
      )`;
      await sql`CREATE TABLE IF NOT EXISTS reviews (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL,
        rating INTEGER NOT NULL DEFAULT 5,
        text TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
    })().catch((e) => {
      done = null; // allow retry on the next request
      throw e;
    });
  }
  return done;
}

/** The single product now: Lifetime Access, one-time Rs 1,000 (months=1200 = lifetime sentinel). */
export async function ensureLifetimePlan(sql: Sql): Promise<void> {
  await ensureSchema2(sql);
  const features = JSON.stringify([
    '1100+ tools & resources — lifetime access',
    'Private Telegram VIP channel',
    'AI tools, courses, premium apps & methods',
    'Daily updates — 1M+ data already shared',
    'One-time payment — no monthly fee',
  ]);
  await sql`
    INSERT INTO plans (slug, name, months, price_pkr, features, active, sort)
    VALUES ('lifetime', 'Lifetime Access', 1200, 1000, ${features}::jsonb, true, 0)
    ON CONFLICT (slug) DO UPDATE
      SET name = 'Lifetime Access', months = 1200, price_pkr = 1000,
          features = ${features}::jsonb, active = true, sort = 0`;
  await sql`UPDATE plans SET active = false WHERE slug <> 'lifetime'`;
}
