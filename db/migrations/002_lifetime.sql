-- Sigma Pack migration 002 — Lifetime model (idempotent)
-- NOTE: the app also applies these lazily at runtime via lib/schema2.ts
-- (ensureSchema2 / ensureLifetimePlan), so this file is documentation +
-- a manual option for the Neon SQL editor. Safe to re-run.

ALTER TABLE settings ADD COLUMN IF NOT EXISTS sadapay_name TEXT NOT NULL DEFAULT 'Yawar Abbas';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS sadapay_number TEXT NOT NULL DEFAULT '03555052009';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS telegram_link TEXT NOT NULL DEFAULT '';

ALTER TABLE orders ADD COLUMN IF NOT EXISTS promo_code TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_pkr INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_screenshot TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  discount_percent INTEGER NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  max_uses INTEGER NOT NULL DEFAULT 0,
  used_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The single product: Lifetime Access, one-time Rs 1,000 (months=1200 = lifetime sentinel).
INSERT INTO plans (slug, name, months, price_pkr, features, active, sort)
VALUES ('lifetime', 'Lifetime Access', 1200, 1000,
  '["1100+ tools & resources — lifetime access","Private Telegram VIP channel","AI tools, courses, premium apps & methods","Daily updates — 1M+ data already shared","One-time payment — no monthly fee"]'::jsonb,
  true, 0)
ON CONFLICT (slug) DO UPDATE
  SET name = 'Lifetime Access', months = 1200, price_pkr = 1000, active = true, sort = 0;

UPDATE plans SET active = false WHERE slug <> 'lifetime';
