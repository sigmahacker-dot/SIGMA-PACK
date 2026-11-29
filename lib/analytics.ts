// Page-view analytics for the static GitHub Pages front-end.
// Table is created lazily (CREATE TABLE IF NOT EXISTS) on first use.
import { db } from './db';

let ensured: Promise<void> | null = null;

export function ensurePageViews(): Promise<void> {
  if (!ensured) {
    const sql = db();
    ensured = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS page_views (
        id BIGSERIAL PRIMARY KEY,
        path TEXT NOT NULL,
        referrer TEXT,
        ua TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`CREATE INDEX IF NOT EXISTS page_views_created_idx ON page_views (created_at DESC)`;
    })().catch((e) => {
      ensured = null;
      throw e;
    });
  }
  return ensured;
}
