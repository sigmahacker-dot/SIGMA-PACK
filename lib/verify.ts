// Email verification + password-reset codes: 6 digits, SHA-256 hashed at
// rest, 10-minute expiry, max 5 attempts. When mail is not configured the
// code is returned as devCode so the owner can test the flow (the UI
// labels this TEST MODE); once mail is configured codes only ever go to
// the inbox.
import { createHash, randomInt } from 'crypto';
import { db } from './db';
import { ensureSchema2 } from './schema2';
import { sendMail } from './mail';

function hashCode(email: string, purpose: string, code: string): string {
  return createHash('sha256').update(`${email}|${purpose}|${code}`).digest('hex');
}

export async function issueCode(
  email: string,
  purpose: 'verify' | 'reset',
): Promise<{ sent: boolean; devCode?: string }> {
  const sql = db();
  await ensureSchema2(sql);
  const code = String(randomInt(100000, 1000000));
  await sql`DELETE FROM email_codes WHERE email = ${email} AND purpose = ${purpose}`;
  await sql`
    INSERT INTO email_codes (email, purpose, code_hash, expires_at)
    VALUES (${email}, ${purpose}, ${hashCode(email, purpose, code)}, now() + interval '10 minutes')`;
  const subject =
    purpose === 'verify' ? 'Sigma Pack — verify your email' : 'Sigma Pack — password reset code';
  const text =
    purpose === 'verify'
      ? `Welcome to Sigma Pack!\n\nYour email verification code is: ${code}\n\nThis code expires in 10 minutes. If you did not create this account, you can ignore this email.`
      : `You requested a password reset for your Sigma Pack account.\n\nYour reset code is: ${code}\n\nThis code expires in 10 minutes. If you did not request this, ignore this email — your password will not change.`;
  const sent = await sendMail(email, subject, text);
  if (sent) return { sent };
  return purpose === 'verify' ? { sent, devCode: code } : { sent };
}

export async function checkCode(email: string, purpose: string, code: string): Promise<boolean> {
  const sql = db();
  await ensureSchema2(sql);
  const rows = (await sql`
    SELECT id, code_hash, attempts FROM email_codes
    WHERE email = ${email} AND purpose = ${purpose} AND expires_at > now()
    ORDER BY created_at DESC LIMIT 1`) as unknown as { id: string; code_hash: string; attempts: number }[];
  if (!rows.length) return false;
  const row = rows[0];
  if (row.attempts >= 5) return false;
  if (row.code_hash !== hashCode(email, purpose, code)) {
    await sql`UPDATE email_codes SET attempts = attempts + 1 WHERE id = ${row.id}`;
    return false;
  }
  await sql`DELETE FROM email_codes WHERE id = ${row.id}`;
  return true;
}
