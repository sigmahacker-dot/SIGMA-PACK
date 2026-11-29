// Database-backed rate limiting for the auth surface. The in-memory
// limiter in validation.ts resets whenever a serverless instance
// recycles, which makes it a speed bump; counters stored in Postgres
// hold across instances, so login brute force stays capped.
import { db } from './db';
import { ensureSchema2 } from './schema2';

export async function rateLimitDb(key: string, limit: number, windowMs: number): Promise<boolean> {
  try {
    const sql = db();
    await ensureSchema2(sql);
    const cutoff = new Date(Date.now() - windowMs).toISOString();
    await sql`DELETE FROM rate_hits WHERE key = ${key} AND ts < ${cutoff}`;
    const rows = (await sql`SELECT COUNT(*)::int AS c FROM rate_hits WHERE key = ${key}`) as unknown as { c: number }[];
    if (rows[0].c >= limit) return false;
    await sql`INSERT INTO rate_hits (key) VALUES (${key})`;
    return true;
  } catch {
    return true; // a broken limiter must never lock everyone out
  }
}
